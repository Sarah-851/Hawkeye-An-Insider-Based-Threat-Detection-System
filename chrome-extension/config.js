/*************************************************
 * HawkEye – Extension Configuration
 *************************************************/

const HawkEyeConfig = {
    BACKEND: {
      BASE_URL: "http://localhost:5000/api/logs",
      DOWNLOAD_ENDPOINT: "/download"
    },
  
    FILE_RULES: {
      NON_EXECUTABLE_EXTENSIONS: [
        ".pdf", ".jpg", ".jpeg", ".png",
        ".docx", ".xlsx", ".pptx",
        ".txt", ".csv", ".zip"
      ],
  
      RISKY_EXTENSIONS: [
        ".exe", ".bat", ".cmd",
        ".vbs", ".ps1", ".scr",
        ".js", ".msi"
      ]
    },
  
    SECURITY: {
      HTTPS_TRUSTED: true
    }
  };
  