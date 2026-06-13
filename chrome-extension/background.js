/*************************************************
 * HawkEye – Download Monitoring
 *************************************************/

// ---------- Browser Detection ----------

importScripts("config.js");

function detectBrowser() {
  const ua = navigator.userAgent;

  if (ua.includes("Edg")) return "Edge";
  if (ua.includes("Brave")) return "Brave";
  if (ua.includes("OPR")) return "Opera";
  if (ua.includes("Chrome")) return "Chrome";

  return "Chromium";
}

// ---------- Trust Evaluation ----------
function isTrustedDownload(download, extension) {
  // Browser explicitly says safe
  if (download.danger === "SAFE") return true;

  // Non-executable files
  if (HawkEyeConfig.FILE_RULES.NON_EXECUTABLE_EXTENSIONS.includes(extension)) {
    return true;
  }

  // HTTPS trust (config driven)
  if (
    HawkEyeConfig.SECURITY.HTTPS_TRUSTED &&
    download.url?.startsWith("https://")
  ) {
    return true;
  }

  return false;
}

// ---------- Listener ----------
chrome.downloads.onChanged.addListener((delta) => {
  if (!delta.state || delta.state.current !== "complete") return;

  chrome.downloads.search({ id: delta.id }, (results) => {
    if (!results || !results.length) return;

    const download = results[0];

    const filename = download.filename
      ? download.filename.split("\\").pop()
      : "unknown";

    const extension = filename.includes(".")
      ? filename.substring(filename.lastIndexOf(".")).toLowerCase()
      : "none";

    const trusted = isTrustedDownload(download, extension);
    const isRisky =
      HawkEyeConfig.FILE_RULES.RISKY_EXTENSIONS.includes(extension);

    const isSuspicious =
      download.danger === "DANGEROUS" ||
      download.danger === "UNCOMMON" ||
      (!trusted && isRisky);

    const logData = {
      eventType: "DOWNLOAD",
      filename,
      extension,
      url: download.url || "unknown",
      referrer: download.referrer || "unknown",
      fileSize: download.fileSize || 0,
      dangerLevel: download.danger || "UNKNOWN",
      sourceTrust: trusted ? "TRUSTED" : "UNTRUSTED",
      suspicious: isSuspicious,
      browser: detectBrowser(),
      timestamp: new Date().toISOString()
    };

    console.log("[HawkEye] Download Event:", logData);

    fetch(
      HawkEyeConfig.BACKEND.BASE_URL +
        HawkEyeConfig.BACKEND.DOWNLOAD_ENDPOINT,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(logData)
      }
    ).catch(err => {
      console.error("[HawkEye] Log failed:", err);
    });
  });
});
