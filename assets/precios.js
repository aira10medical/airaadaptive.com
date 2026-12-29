// Precios vigentes desde la misma fuente que usa AIRA. Si no responde, queda el texto de la página.
fetch("https://xdofwnncvhgdcsxlslci.supabase.co/functions/v1/aira-pro/plans").then((r) => r.json()).then((j) => {
  for (const el of document.querySelectorAll("[data-plan]")) {
    const p = (j.plans || []).find((x) => x.tier === el.dataset.plan);
    if (p && el.firstChild?.nodeType === 3) el.firstChild.nodeValue = "USD " + p.price.replace(/\.00$/, "").replace(".", ",");
    if (p && p.ars) {
      let a = el.querySelector(".ars");
      if (!a) { a = document.createElement("small"); a.className = "ars"; a.style.display = "block"; el.append(a); }
      a.textContent = "Argentina: $ " + p.ars.toLocaleString("es-AR");
    }
  }
}).catch(() => {});
