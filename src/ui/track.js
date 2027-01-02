export function track(eventName, toolPage) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", eventName, {
    tool_page: toolPage,
    site_language: "en",
  });
}
