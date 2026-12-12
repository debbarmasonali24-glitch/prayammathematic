/**
 * Prayam Mathematics Classes — Google Drive API v3 Client Configuration
 *
 * SECURITY NOTE:
 * Only put your public Google OAuth 2.0 Web Client ID (and optional Browser API Key) here.
 * NEVER put an OAuth Client Secret or Service Account JSON key in frontend code.
 *
 * Setup in Google Cloud Console:
 * 1. Enable "Google Drive API" in APIs & Services -> Library.
 * 2. Create an OAuth 2.0 Client ID (Application type: Web application).
 * 3. Add your website URL (e.g. https://prayam-mathematics-classes.web.app and http://localhost)
 *    under Authorized JavaScript origins.
 * 4. Paste the Client ID below OR save it inside Admin Dashboard -> 11 Google Drive API.
 */
window.PRAYAM_GDRIVE_CONFIG = {
  clientId: "YOUR_GOOGLE_OAUTH_CLIENT_ID.apps.googleusercontent.com",
  apiKey: "",
  folderId: "",
  folderName: "Prayam Mathematics Classes",
  scope: "https://www.googleapis.com/auth/drive.file"
};
