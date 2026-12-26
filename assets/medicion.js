// Medición del sitio (Google Analytics 4). No carga nada hasta que la persona acepta. Solo en la portada y /pro/.
(() => {
  const ID = "G-S0XH19D3PH", KEY = "aira_consent";
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const save = (v) => { try { localStorage.setItem(KEY, v); } catch {} };
  let on = false;
  window.airaEvent = (name) => { if (on) window.gtag("event", name); };
  function load() {
    on = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    // Sin parámetros ni fragmentos en la dirección: ahí pueden viajar datos de sesión.
    window.gtag("config", ID, { page_location: location.origin + location.pathname, allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.append(s);
  }
  document.addEventListener("click", (e) => {
    const href = e.target.closest?.("a[href]")?.getAttribute("href") || "";
    if (href.includes("claude.ai/directory")) window.airaEvent("cta_free");
    else if (/(^|\/)pro\/$/.test(href)) window.airaEvent("cta_pro");
    else if (href.startsWith("mailto:") || href.includes("/contact")) window.airaEvent("generate_lead");
  });
  if (read() === "si") return load();
  if (read() === "no") return;
  const box = document.createElement("div");
  box.setAttribute("role", "region");
  box.setAttribute("aria-label", "Cookies");
  box.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;z-index:99;max-width:640px;margin:auto;padding:14px 16px;background:#0e1626;color:#e8edf6;border:1px solid #2a3652;border-radius:12px;font-size:14px;line-height:1.4;display:flex;gap:10px;flex-wrap:wrap;align-items:center";
  const text = document.createElement("span");
  text.style.flex = "1 1 260px";
  text.textContent = "Usamos Google Analytics para medir visitas, solo si aceptás. · We use Google Analytics to measure visits, only if you accept.";
  box.append(text);
  for (const [label, v] of [["Rechazar · Reject", "no"], ["Aceptar · Accept", "si"]]) {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = label;
    b.style.cssText = "padding:8px 14px;border-radius:8px;border:1px solid #6b7a99;background:transparent;color:inherit;cursor:pointer;font:inherit";
    b.onclick = () => { save(v); box.remove(); if (v === "si") load(); };
    box.append(b);
  }
  document.body.append(box);
})();
