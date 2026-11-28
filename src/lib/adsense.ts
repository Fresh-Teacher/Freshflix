export const ADSENSE_CLIENT = "ca-pub-8782637659456848";
export const ADSENSE_SLOTS = { catalog: "6708057658", content: "7993219163" } as const;
export const ADSENSE_SCRIPT = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
export const ADSENSE_BOOTSTRAP = `if (["freshflix.live", "www.freshflix.live"].includes(window.location.hostname) && !document.getElementById("freshflix-adsense")) {
  var adScript = document.createElement("script");
  adScript.id = "freshflix-adsense";
  adScript.async = true;
  adScript.crossOrigin = "anonymous";
  adScript.src = ${JSON.stringify(ADSENSE_SCRIPT)};
  document.head.appendChild(adScript);
}`;

export function queueAd(element: HTMLElement, enqueue: () => void) {
  if (element.dataset["adQueued"] || element.dataset["adsbygoogleStatus"]) return;
  if (element.getBoundingClientRect().width <= 0) return;
  element.dataset["adQueued"] = "true";
  try { enqueue(); } catch { delete element.dataset["adQueued"]; }
}