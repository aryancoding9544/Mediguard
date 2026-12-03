import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse
from app.core.config import settings
from app.api.v1.router import api_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="MEDIGUARD AI-Powered Prescription OCR & Medicine Verification API",
    version="1.0.0",
)

# Configure CORS for Mobile Client & Web Viewers
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

# Include API v1 Router
app.include_router(api_router, prefix=settings.API_V1_STR)

PRIVACY_POLICY_HTML = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MediGuard - Privacy Policy</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 780px; margin: 40px auto; padding: 0 20px; line-height: 1.65; color: #1E293B; background: #F8FAFC; }
    .card { background: #FFFFFF; border-radius: 16px; padding: 32px; box-shadow: 0 4px 20px rgba(15, 23, 42, 0.06); }
    h1 { color: #0F172A; margin-top: 0; }
    h2 { color: #0D9488; margin-top: 28px; font-size: 1.15rem; }
    p, li { color: #475569; }
    .badge { display: inline-block; background: #CCFBF1; color: #0F766E; padding: 4px 10px; border-radius: 999px; font-size: 0.8rem; font-weight: 600; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">Last Updated: December 2026</span>
    <h1>MediGuard Privacy Policy</h1>
    <p>MediGuard ("we", "our", or "the app") helps users read handwritten prescriptions, cross-check purchased medicine packaging, and ask general medication questions using AI.</p>

    <h2>1. Information You Provide</h2>
    <ul>
      <li><strong>Camera &amp; Photo Library Images:</strong> When you scan a prescription or medicine strip, the selected image is transmitted over encrypted HTTPS to our backend API solely to perform AI vision OCR and verification analysis.</li>
      <li><strong>AI Consultation Messages:</strong> Questions you type in Dr. MediGuard AI Chat (and any prescription/audit record you explicitly attach) are sent over HTTPS to generate a response.</li>
      <li><strong>Local Profile &amp; Scan History:</strong> Your display name, region label, saved scan results, and photos are stored locally on your device. MediGuard does not require user accounts or maintain a remote user database of your prescription history.</li>
    </ul>

    <h2>2. Third-Party AI Processing</h2>
    <p>Images and chat prompts submitted for analysis are processed via the Google Gemini API through our secured backend. We do not sell your personal or health-related data, and we do not use third-party advertising SDKs.</p>

    <h2>3. Data Retention &amp; Deletion</h2>
    <p>Our backend processes requests in memory and does not persist your prescription images in long-term server databases. You can permanently delete individual history items or wipe all locally stored images, history, and profile data at any time inside the app via <strong>History &rarr; Clear All</strong> or <strong>Profile &rarr; Delete All My Data</strong>, or by uninstalling the app.</p>

    <h2>4. Children's Privacy</h2>
    <p>MediGuard is not directed to children under 13 and should be used by adults or under adult supervision.</p>

    <h2>5. Medical Disclaimer</h2>
    <p>MediGuard is an informational AI tool and is not a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified physician or registered pharmacist before taking or changing any medication.</p>

    <h2>6. Contact Us</h2>
    <p>For privacy questions or data inquiries, contact: <a href="mailto:aryancoding77@gmail.com">aryancoding77@gmail.com</a></p>
  </div>
</body>
</html>"""

TERMS_HTML = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MediGuard - Terms of Use &amp; Medical Disclaimer</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 780px; margin: 40px auto; padding: 0 20px; line-height: 1.65; color: #1E293B; background: #F8FAFC; }
    .card { background: #FFFFFF; border-radius: 16px; padding: 32px; box-shadow: 0 4px 20px rgba(15, 23, 42, 0.06); }
    h1 { color: #0F172A; margin-top: 0; }
    h2 { color: #0D9488; margin-top: 24px; font-size: 1.15rem; }
    .warn { background: #FFFBEB; border: 1px solid #FDE68A; padding: 14px 16px; border-radius: 12px; color: #92400E; }
    p, li { color: #475569; }
  </style>
</head>
<body>
  <div class="card">
    <h1>MediGuard Terms of Use &amp; Medical Disclaimer</h1>
    <div class="warn">
      <strong>Important Medical Notice:</strong> MediGuard uses artificial intelligence to assist with reading prescriptions and comparing medicine packaging. AI outputs can contain errors. Always verify every medication, dosage, and expiry date with a licensed physician or pharmacist.
    </div>
    <h2>1. Informational Use Only</h2>
    <p>MediGuard (including Dr. MediGuard AI Chat) provides general educational and informational guidance only. It is not a medical device, does not establish a doctor-patient relationship, and must not be used in medical emergencies.</p>
    <h2>2. Emergencies</h2>
    <p>If you experience severe symptoms or a medical emergency, contact local emergency services (e.g., 112 / 911) immediately.</p>
    <h2>3. Contact</h2>
    <p>Questions about these terms can be sent to <a href="mailto:aryancoding77@gmail.com">aryancoding77@gmail.com</a>.</p>
  </div>
</body>
</html>"""

@app.get("/")
def root():
    return {
        "project": "MEDIGUARD",
        "status": "online",
        "docs": "/docs",
        "privacy": "/privacy",
        "terms": "/terms",
        "version": "1.0.0",
    }

@app.get("/health")
def health_check():
    has_gemini = bool(settings.GEMINI_API_KEY)
    return {
        "status": "healthy",
        "gemini_configured": has_gemini,
        "model": settings.GEMINI_MODEL,
    }

@app.get("/privacy", response_class=HTMLResponse)
def privacy_policy():
    return HTMLResponse(content=PRIVACY_POLICY_HTML)

@app.get("/terms", response_class=HTMLResponse)
def terms_of_use():
    return HTMLResponse(content=TERMS_HTML)
