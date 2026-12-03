import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { File } from 'expo-file-system';
import { PrescriptionAnalysisResult, VerificationComparisonResult } from '../constants/types';

export const PRODUCTION_API_URL = (
  process.env.EXPO_PUBLIC_API_URL || 'https://mediguard-backend-v8k8.onrender.com'
).replace(/\/+$/, '');

export const PRIVACY_POLICY_URL = `${PRODUCTION_API_URL}/privacy`;
export const TERMS_URL = `${PRODUCTION_API_URL}/terms`;

const isDevMode = typeof __DEV__ !== 'undefined' && __DEV__;

/**
 * Resolves candidate backend URLs.
 * In production builds, strictly uses the HTTPS production endpoint.
 * In development builds, falls back to local dev servers after the configured URL.
 */
function getCandidateBaseUrls(): string[] {
  const list: string[] = [];

  if (PRODUCTION_API_URL) {
    list.push(PRODUCTION_API_URL);
  }

  if (!isDevMode) {
    return Array.from(new Set(list));
  }

  if (Platform.OS === 'android') {
    list.push('http://localhost:8000');
    list.push('http://10.0.2.2:8000');
  } else {
    list.push('http://localhost:8000');
  }

  const hostUri = Constants.expoConfig?.hostUri || (Constants as any)?.manifest?.debuggerHost;
  if (hostUri) {
    const ip = hostUri.split(':')[0];
    if (ip) {
      list.push(`http://${ip}:8000`);
    }
  }

  return Array.from(new Set(list));
}

let activeBaseUrl: string | null = null;

export function getApiBaseUrl(): string {
  if (activeBaseUrl) return activeBaseUrl;
  const candidates = getCandidateBaseUrls();
  return candidates[0] || PRODUCTION_API_URL;
}

export const API_BASE_URL = getApiBaseUrl();

export async function checkBackendHealth(timeoutMs: number = 15000): Promise<{
  ok: boolean;
  geminiConfigured?: boolean;
  model?: string;
}> {
  const base = getApiBaseUrl();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${base}/health`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!res.ok) return { ok: false };
    const data = await res.json();
    return {
      ok: data?.status === 'healthy',
      geminiConfigured: Boolean(data?.gemini_configured),
      model: data?.model,
    };
  } catch {
    clearTimeout(timeoutId);
    return { ok: false };
  }
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timeoutId);
    return res;
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
}

async function postJsonWithFallback(
  endpointPath: string,
  bodyObj: any,
  timeoutMs: number = 60000
): Promise<Response> {
  const candidates = getCandidateBaseUrls();
  if (activeBaseUrl && candidates.includes(activeBaseUrl)) {
    candidates.sort((a) => (a === activeBaseUrl ? -1 : 1));
  }

  for (const base of candidates) {
    const url = `${base}${endpointPath}`;
    const reqInit: RequestInit = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(bodyObj),
    };

    try {
      if (isDevMode) console.log(`[MediGuard] POST -> ${url}`);
      let res = await fetchWithTimeout(url, reqInit, timeoutMs);

      // Retry once if cloud instance was waking up (502/503/504)
      if (res.status === 502 || res.status === 503 || res.status === 504) {
        await new Promise((r) => setTimeout(r, 2000));
        res = await fetchWithTimeout(url, reqInit, timeoutMs);
      }

      activeBaseUrl = base;
      return res;
    } catch (err: any) {
      if (isDevMode) {
        console.warn(`[MediGuard] Request failed for ${url}:`, err?.message || err);
      }

      // Retry once on transient network drop / cold-start socket reset
      if (
        err?.name !== 'AbortError' &&
        (err?.message?.includes('unexpected end of stream') ||
          err?.message?.includes('Network request failed'))
      ) {
        try {
          await new Promise((r) => setTimeout(r, 1200));
          const retryRes = await fetchWithTimeout(url, reqInit, timeoutMs);
          activeBaseUrl = base;
          return retryRes;
        } catch {
          // fall through to next candidate or error
        }
      }
    }
  }

  throw new Error(
    'Unable to reach MediGuard servers right now. Please check your internet connection and try again.'
  );
}

async function parseErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const raw = await response.text();
    if (!raw) return fallback;
    try {
      const parsed = JSON.parse(raw);
      if (typeof parsed?.detail === 'string' && parsed.detail.trim()) {
        return parsed.detail;
      }
    } catch {
      // plain text fallback
    }
    return fallback;
  } catch {
    return fallback;
  }
}

async function fallbackUriToBase64(uri: string): Promise<string> {
  try {
    const res = await fetch(uri);
    const blob = await res.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const resultStr = reader.result as string;
        if (resultStr && resultStr.includes(',')) {
          resolve(resultStr.split(',')[1]);
        } else {
          resolve(resultStr || '');
        }
      };
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(blob);
    });
  } catch (err) {
    throw err;
  }
}

export async function resolveImageBase64(
  uri: string,
  preloadedBase64?: string | null
): Promise<string> {
  if (preloadedBase64 && preloadedBase64.length > 50) {
    if (preloadedBase64.includes(',')) {
      return preloadedBase64.split(',')[1];
    }
    return preloadedBase64;
  }

  if (uri.startsWith('data:')) {
    return uri.split(',')[1];
  }

  if (uri.startsWith('file://') || uri.startsWith('content://') || uri.startsWith('/')) {
    try {
      const file = new File(uri);
      const b64 = await file.base64();
      if (b64 && b64.length > 50) {
        return b64;
      }
    } catch {
      // fall through to fetch/FileReader
    }
  }

  return await fallbackUriToBase64(uri);
}

export async function analyzePrescriptionImage(
  imageUri: string,
  preloadedBase64?: string | null
): Promise<PrescriptionAnalysisResult> {
  const base64 = await resolveImageBase64(imageUri, preloadedBase64);

  if (!base64 || base64.length < 50) {
    throw new Error(
      'Image data could not be read from device. Please select or capture the prescription photo again.'
    );
  }

  const response = await postJsonWithFallback('/api/v1/prescriptions/analyze-base64', {
    image_base64: base64,
    mime_type: 'image/jpeg',
  });

  if (!response.ok) {
    const detail = await parseErrorMessage(
      response,
      'Could not analyze the prescription image. Please try again with a clearer photo.'
    );
    throw new Error(detail);
  }

  return await response.json();
}

export async function verifyPrescriptionAndMedicines(
  prescription: { uri: string; base64?: string | null },
  medicines: Array<{ uri: string; base64?: string | null }>
): Promise<VerificationComparisonResult> {
  const rxBase64 = await resolveImageBase64(prescription.uri, prescription.base64);

  const medicinePayloads = await Promise.all(
    medicines.map(async (m) => ({
      image_base64: await resolveImageBase64(m.uri, m.base64),
      mime_type: 'image/jpeg',
    }))
  );

  const response = await postJsonWithFallback('/api/v1/prescriptions/verify-base64', {
    prescription_image: {
      image_base64: rxBase64,
      mime_type: 'image/jpeg',
    },
    medicine_images: medicinePayloads,
  });

  if (!response.ok) {
    const detail = await parseErrorMessage(
      response,
      'Could not complete verification. Please ensure all photos are clear and try again.'
    );
    throw new Error(detail);
  }

  return await response.json();
}

export async function sendDoctorChatMessage(
  message: string,
  history: Array<{ role: string; content: string }> = [],
  attachedPrescription?: any
): Promise<string> {
  const response = await postJsonWithFallback('/api/v1/chat/message', {
    message,
    history,
    attached_prescription: attachedPrescription || null,
  });

  if (!response.ok) {
    const detail = await parseErrorMessage(
      response,
      'MediGuard AI assistant is temporarily busy. Please try again in a moment.'
    );
    throw new Error(detail);
  }

  const data = await response.json();
  return data.reply;
}
