/**
 * Prayam Mathematics Classes — Google Drive Storage API v3 Integration
 * Uses Google Identity Services (OAuth 2.0 Token Client) + Drive REST API v3.
 */
(function () {
  let accessToken = "";
  let tokenExpiresAt = 0;
  let gsiLoadingPromise = null;

  function getConfig(overrideCfg) {
    const fileCfg = window.PRAYAM_GDRIVE_CONFIG || {};
    const merged = { ...fileCfg, ...(overrideCfg || {}) };
    if (!merged.clientId || String(merged.clientId).startsWith("YOUR_")) {
      merged.clientId = fileCfg.clientId && !String(fileCfg.clientId).startsWith("YOUR_")
        ? fileCfg.clientId
        : "";
    }
    return merged;
  }

  function isConfigured(overrideCfg) {
    const cfg = getConfig(overrideCfg);
    return Boolean(cfg.clientId && !String(cfg.clientId).startsWith("YOUR_"));
  }

  function isConnected() {
    return Boolean(accessToken && Date.now() < tokenExpiresAt - 10000);
  }

  function loadGsiScript() {
    if (window.google?.accounts?.oauth2) return Promise.resolve();
    if (gsiLoadingPromise) return gsiLoadingPromise;
    gsiLoadingPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
      if (existing) {
        existing.addEventListener("load", resolve);
        existing.addEventListener("error", () => reject(new Error("Failed to load Google Identity Services.")));
        return;
      }
      const s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client";
      s.async = true;
      s.defer = true;
      s.onload = resolve;
      s.onerror = () => reject(new Error("Could not load Google Identity Services script."));
      document.head.appendChild(s);
    });
    return gsiLoadingPromise;
  }

  async function connect(overrideCfg) {
    const cfg = getConfig(overrideCfg);
    if (!cfg.clientId) {
      throw new Error(
        "Google OAuth Client ID is not configured yet. Add it in google-drive-config.js or below."
      );
    }
    await loadGsiScript();
    return new Promise((resolve, reject) => {
      try {
        const client = window.google.accounts.oauth2.initTokenClient({
          client_id: cfg.clientId,
          scope: cfg.scope || "https://www.googleapis.com/auth/drive.file",
          callback: (resp) => {
            if (resp.error) {
              reject(new Error(resp.error_description || resp.error));
              return;
            }
            accessToken = resp.access_token;
            tokenExpiresAt = Date.now() + Number(resp.expires_in || 3600) * 1000;
            resolve({ accessToken, expiresAt: tokenExpiresAt });
          }
        });
        client.requestAccessToken({ prompt: accessToken ? "" : "consent" });
      } catch (err) {
        reject(err);
      }
    });
  }

  function disconnect() {
    if (accessToken && window.google?.accounts?.oauth2?.revoke) {
      try {
        window.google.accounts.oauth2.revoke(accessToken);
      } catch (_) {}
    }
    accessToken = "";
    tokenExpiresAt = 0;
  }

  async function driveFetch(url, options = {}) {
    if (!isConnected()) {
      throw new Error("Google Drive is not connected. Click 'Connect Google Drive' first.");
    }
    const headers = new Headers(options.headers || {});
    headers.set("Authorization", `Bearer ${accessToken}`);
    const res = await fetch(url, { ...options, headers });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Google Drive API error (${res.status}): ${text.slice(0, 220)}`);
    }
    return await res.json();
  }

  async function ensureFolder(folderName, configuredFolderId) {
    if (configuredFolderId) return configuredFolderId;
    const name = (folderName || "Prayam Mathematics Classes").replace(/'/g, "\\'");
    const q = encodeURIComponent(
      `mimeType='application/vnd.google-apps.folder' and name='${name}' and trashed=false`
    );
    const list = await driveFetch(
      `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)`
    );
    if (list.files && list.files.length) {
      return list.files[0].id;
    }
    const created = await driveFetch("https://www.googleapis.com/drive/v3/files", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: folderName || "Prayam Mathematics Classes",
        mimeType: "application/vnd.google-apps.folder"
      })
    });
    return created.id;
  }

  async function uploadFile(file, overrideCfg, makePublic = true) {
    if (!file) throw new Error("Select a file to upload.");
    const cfg = getConfig(overrideCfg);
    const parentId = await ensureFolder(cfg.folderName, cfg.folderId);

    const metadata = {
      name: file.name,
      parents: parentId ? [parentId] : undefined
    };

    const form = new FormData();
    form.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }));
    form.append("file", file);

    const uploaded = await driveFetch(
      "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,webViewLink,webContentLink",
      {
        method: "POST",
        body: form
      }
    );

    if (makePublic && uploaded.id) {
      try {
        await driveFetch(`https://www.googleapis.com/drive/v3/files/${uploaded.id}/permissions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: "reader", type: "anyone" })
        });
      } catch (permErr) {
        console.warn("Could not set public read permission on Drive file:", permErr);
      }
    }

    return {
      ...uploaded,
      directDownloadUrl: `https://drive.google.com/uc?export=download&id=${uploaded.id}`,
      directImageUrl: `https://lh3.googleusercontent.com/d/${uploaded.id}=w1600`,
      directThumbnailUrl: `https://drive.google.com/thumbnail?id=${uploaded.id}&sz=w1200`,
      previewEmbedUrl: `https://drive.google.com/file/d/${uploaded.id}/preview`
    };
  }

  async function uploadJsonBackup(filename, dataObj, overrideCfg) {
    const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: "application/json" });
    const file = new File([blob], filename, { type: "application/json" });
    return await uploadFile(file, overrideCfg, false);
  }

  async function listFiles(overrideCfg) {
    const cfg = getConfig(overrideCfg);
    const folderId = await ensureFolder(cfg.folderName, cfg.folderId);
    const q = encodeURIComponent(`'${folderId}' in parents and trashed=false`);
    const res = await driveFetch(
      `https://www.googleapis.com/drive/v3/files?q=${q}&orderBy=modifiedTime desc&pageSize=40&fields=files(id,name,mimeType,size,modifiedTime,webViewLink,webContentLink)`
    );
    return (res.files || []).map((f) => ({
      ...f,
      directDownloadUrl: `https://drive.google.com/uc?export=download&id=${f.id}`,
      directImageUrl: `https://lh3.googleusercontent.com/d/${f.id}=w1600`,
      directThumbnailUrl: `https://drive.google.com/thumbnail?id=${f.id}&sz=w1200`,
      previewEmbedUrl: `https://drive.google.com/file/d/${f.id}/preview`
    }));
  }

  function convertShareUrl(url) {
    const str = String(url || "").trim();
    const match = str.match(/\/d\/([a-zA-Z0-9_-]{10,})/) || str.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
    if (!match) {
      return {
        id: "",
        directDownloadUrl: str,
        directImageUrl: str,
        directThumbnailUrl: str,
        previewEmbedUrl: str
      };
    }
    const id = match[1];
    return {
      id,
      directDownloadUrl: `https://drive.google.com/uc?export=download&id=${id}`,
      directImageUrl: `https://lh3.googleusercontent.com/d/${id}=w1600`,
      directThumbnailUrl: `https://drive.google.com/thumbnail?id=${id}&sz=w1200`,
      previewEmbedUrl: `https://drive.google.com/file/d/${id}/preview`
    };
  }

  window.PrayamGoogleDrive = {
    getConfig,
    isConfigured,
    isConnected,
    connect,
    disconnect,
    uploadFile,
    uploadJsonBackup,
    listFiles,
    convertShareUrl
  };
})();
