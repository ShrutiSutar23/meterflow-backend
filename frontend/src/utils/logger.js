export const logger = {
  info: (...args) => console.log("[INFO]", ...args),
  warn: (...args) => console.warn("[WARN]", ...args),
  error: (...args) => console.error("[ERROR]", ...args),

  // 🔥 critical: store logs for debugging blank screen issues
  capture: (message, error) => {
    const log = {
      message,
      error: error?.stack || error,
      time: new Date().toISOString(),
    };

    console.error("[CAPTURED]", log);

    const prev = JSON.parse(localStorage.getItem("app_logs") || "[]");
    prev.push(log);
    localStorage.setItem("app_logs", JSON.stringify(prev));
  },
};