// Events stay local to this portfolio.
export function trackEvent(name, detail = {}) {
  window.dispatchEvent(new CustomEvent("portfolio:" + name, { detail }));
}
