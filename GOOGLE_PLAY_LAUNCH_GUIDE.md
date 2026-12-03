# MediGuard — Google Play Production Launch Guide

Everything in `mediguard-mobile` and `mediguard-backend` is now configured for a Google Play production release (`com.aryancoding77.mediguard`).

---

## 1. Deploy the Updated Backend (Required for Live Privacy & Terms URLs)

`mediguard-backend/app/main.py` now hosts:
- `https://mediguard-backend-v8k8.onrender.com/privacy` (Privacy Policy)
- `https://mediguard-backend-v8k8.onrender.com/terms` (Terms of Use & Medical Disclaimer)

Push your changes to GitHub (or trigger a Render redeploy) so those two URLs go live before submitting to Google Play:

```bash
git add .
git commit -m "Prepare MediGuard for Google Play production launch"
git push origin main
```

Verify after Render finishes deploying:
- Open `https://mediguard-backend-v8k8.onrender.com/privacy`
- Open `https://mediguard-backend-v8k8.onrender.com/terms`

---

## 2. Build the Signed Android App Bundle (`.aab`) with EAS

Run from `mediguard-mobile`:

```bash
cd mediguard-mobile
eas build --platform android --profile production
```

- EAS uses `"buildType": "app-bundle"` and `"autoIncrement": true` (`eas.json`).
- On the first production build, EAS will prompt to generate and manage your **Android Keystore** automatically — choose **Yes** (let Expo manage it).
- *(Optional)* To sideload-test the exact production release on your Android phone first:
  ```bash
  eas build --platform android --profile production-apk
  ```

---

## 3. Set Up Google Play Console & Submit

1. **Create App in Google Play Console**:
   - App name: `MediGuard`
   - Default language: `English (United States)`
   - App or game: `App`
   - Free or paid: `Free`
   - Package ID: `com.aryancoding77.mediguard`

2. **Upload Your First `.aab` (Manual or Automated)**:
   - **Important**: Google Play requires you to upload the **first** `.aab` release manually in **Testing → Internal testing → Create new release** before API uploads via `eas submit` will work.
   - For all subsequent releases, you can automate submission with a Google Service Account JSON key:
     ```bash
     eas submit --platform android --latest
     ```

3. **Required Play Console App Content Declarations**:
   - **Privacy Policy URL**: `https://mediguard-backend-v8k8.onrender.com/privacy`
   - **App Access**: All functionality works without login credentials (no login wall).
   - **Ads**: No, my app does not contain ads.
   - **Content Rating (IARC)**: Complete questionnaire (Medical/Health informational app; no violence/gambling; user-generated content is private AI chat).
   - **Target Audience**: 18+ (or 13+; not directed at children under 13).
   - **Health Apps Declaration** (Critical for Medical AI apps):
     - Select the relevant health information/medication reference category and clearly note that **MediGuard is an informational AI assistant for prescription transcription and medicine packaging comparison, not a medical device or clinical diagnostic tool**, and includes prominent in-app medical disclaimers + first-launch acknowledgment.
   - **Data Safety Form**:
     - Does your app collect or share any of the required user data types? **Yes** (user-submitted photos/files and in-app AI messages are transmitted over encrypted HTTPS to your backend + Google Gemini API to generate the analysis; not stored in a remote user database, not sold, and not used for ads).
     - Data types transmitted:
       - **Photos and videos → Photos** (Prescription and medicine packaging images — collected/processed transiently for app functionality, encrypted in transit).
       - **Messages / App interactions** (Chat queries sent to AI assistant — processed transiently for app functionality, encrypted in transit).
     - **Data Deletion**: Users can delete all locally stored scans, images, and profile data in-app via **History → Clear All** or **Profile → Delete All My Data**.

4. **Store Listing Assets Needed in Play Console**:
   - **App Icon**: `512 × 512` PNG (use `mediguard-mobile/assets/icon.png` resized to 512×512 if needed, or Play Console accepts 512×512 PNG up to 1024KB).
   - **Feature Graphic**: `1024 × 500` PNG/JPG.
   - **Phone Screenshots**: At least 2–4 screenshots (16:9 or 9:16, min 320px, max 3840px) showing Home, Prescription Scanner, Dual Verification Result, and AI Chat.
   - **Short Description (≤ 80 chars)**:
     `AI prescription reader, medicine strip verifier & medication safety assistant.`
   - **Full Description**:
     Explain Prescription OCR, Dual Verification (Rx vs. purchased medicine batch/expiry/salt check), Local History Vault, and MediGuard AI Assistant — and include a clear informational medical disclaimer at the bottom.
