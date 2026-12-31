// Espacio de trabajo adaptable, igual para todos los rubros: anchos arrastrables, panel lateral y columnas.
// Solo guarda preferencias visuales (por usuario, en este navegador). Nunca guarda contenido.
window.Paneles = (() => {
  let clave = "aira_ui:anon", pref = {}, actual = null;
  const T = (es, en) => (LANG === "en" ? en : es);
  const guardar = () => { try { localStorage.setItem(clave, JSON.stringify(pref)); } catch {} };
  const entre = (v, a, b) => Math.min(Math.max(v, a), Math.max(a, b));
  const ancha = () => matchMedia("(min-width:1101px)").matches;

  /** Manija de arrastre (mouse, táctil y flechas). mover recibe la posición horizontal; doble clic restaura. */
  function manija(nombre, mover, restaurar, paso) {
    const m = document.createElement("div"); m.className = "manija"; m.tabIndex = 0;
    m.setAttribute("role", "separator"); m.setAttribute("aria-orientation", "vertical"); m.setAttribute("aria-label", nombre); m.title = nombre;
    m.onpointerdown = (e) => {
      e.preventDefault(); e.stopPropagation(); m.setPointerCapture(e.pointerId); document.body.classList.add("arrastrando");
      m.onpointermove = (ev) => mover(ev.clientX);
      m.onpointerup = m.onpointercancel = () => { m.onpointermove = null; document.body.classList.remove("arrastrando"); guardar(); };
    };
    m.ondblclick = (e) => { e.stopPropagation(); restaurar(); guardar(); };
    m.onclick = (e) => e.stopPropagation();
    m.onkeydown = (e) => { if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; e.preventDefault(); paso(e.key === "ArrowRight" ? 24 : -24); guardar(); };
    return m;
  }
  const variable = (n, v) => (v ? document.documentElement.style.setProperty(n, Math.round(v) + "px") : document.documentElement.style.removeProperty(n));
  const poner = (k, n, v) => { pref[k] = v ? Math.round(v) : undefined; variable(n, v); };

  /* ── Menú izquierdo ── */
  const menu = (w) => poner("menu", "--menu", w && entre(w, 200, 420));
  /* ── Vista central ── */
  const vista = (w) => poner("vista", "--vista", w && entre(w, 420, $("log").clientWidth - 32));
  const manijaVista = () => manija(T("Ancho del área de trabajo", "Workspace width"),
    (x) => { const c = $("chat").getBoundingClientRect(); vista(2 * (x - (c.left + c.width / 2))); }, () => vista(0),
    (d) => vista($("chat").getBoundingClientRect().width + d));

  /* ── Panel lateral ── */
  const zona = document.createElement("section"), sep = manija("Ancho del panel", (x) => panel(innerWidth - x), () => panel(0), (d) => panel(zona.getBoundingClientRect().width - d));
  const panel = (w) => poner("panel", "--panel-w", w && entre(w, 360, innerWidth - 360 - ($("nav").offsetWidth || 0)));
  zona.id = "work"; zona.hidden = true; zona.setAttribute("aria-label", "Panel de trabajo"); sep.id = "sep"; sep.hidden = true;
  let cabeza, titulo, estado, cuerpo, completo, acciones;

  function preparar() {
    ICONS.expand = '<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>';
    ICONS.shrink = '<path d="M20 10h-6V4M14 10l7-7M4 14h6v6M10 14l-7 7"/>';
    titulo = el("strong", ""); estado = el("span", "muted"); estado.setAttribute("role", "status"); acciones = el("span", "acciones");
    completo = icon("expand", T("Pantalla completa", "Full screen"), () => pantalla(!zona.classList.contains("completo")));
    const fin = btn("pill fin-voz", T("Finalizar voz", "End voice"), () => hangUp());
    cabeza = el("header", "", titulo, estado, el("span", "sp"), acciones, fin, completo, icon("x", T("Cerrar panel", "Close panel"), () => cerrar()));
    cuerpo = el("div", "scroll");
    zona.append(cabeza, cuerpo); document.querySelector("main").after(sep, zona);
    $("nav").append(manija(T("Ancho del menú", "Menu width"), (x) => menu(x), () => menu(0), (d) => menu($("nav").offsetWidth + d)));
  }
  function pantalla(on) {
    zona.classList.toggle("completo", on);
    completo.replaceChildren(svg(on ? "shrink" : "expand"));
    completo.title = on ? T("Restaurar", "Restore") : T("Pantalla completa", "Full screen"); completo.setAttribute("aria-label", completo.title);
  }
  /** Devuelve false si hay cambios sin guardar y todavía no se confirmó descartarlos. */
  function soltar() {
    if (!actual?.sucio?.()) return true;
    if (actual.avisado) return true;
    actual.avisado = true; estado.textContent = T("Cambios sin guardar · repetí la acción para descartarlos", "Unsaved changes · repeat to discard");
    return false;
  }
  /** Abre cualquier contenido al lado de la conversación. armar() devuelve el nodo y se vuelve a llamar cuando los datos cambian. */
  function abrir(nombre, armar, extra = {}) {
    if (!soltar()) return false;
    actual = { nombre, armar, ...extra };
    titulo.textContent = nombre; estado.textContent = ""; acciones.replaceChildren(...(extra.botones ?? []));
    cuerpo.replaceChildren(armar()); cuerpo.scrollTop = 0; zona.hidden = sep.hidden = false; document.body.classList.add("con-panel");
    return true;
  }
  function cerrar(forzar) {
    if (!forzar && !soltar()) return false;
    actual = null; zona.hidden = sep.hidden = true; cuerpo.replaceChildren(); pantalla(false); document.body.classList.remove("con-panel");
    return true;
  }
  function refrescar() {
    if (!actual || actual.sucio) return; // un texto en edición no se pisa
    const nodo = actual.armar();
    if (nodo === cuerpo.firstChild) return;
    const arriba = cuerpo.scrollTop, abiertos = [...cuerpo.querySelectorAll("details[open]")].map((d) => d.dataset.key);
    cuerpo.replaceChildren(nodo); cuerpo.querySelectorAll("details").forEach((d) => { if (abiertos.includes(d.dataset.key)) d.open = true; });
    cuerpo.scrollTop = arriba;
  }
  /** Editor de texto lateral, con deshacer, rehacer y guardar. */
  function editar(nombre, texto, onSave) {
    const area = el("textarea", "editor"); area.value = texto; area.setAttribute("aria-label", nombre);
    let base = texto, pasos = [texto], i = 0, t;
    const marcar = () => { const sucio = area.value !== base; estado.textContent = sucio ? T("Cambios sin guardar", "Unsaved changes") : T("Guardado", "Saved");
      atras.disabled = !i && area.value === pasos[0]; adelante.disabled = i >= pasos.length - 1; grabar.disabled = !sucio; if (actual) actual.avisado = false; };
    const anotar = () => { clearTimeout(t); if (area.value !== pasos[i]) { pasos = [...pasos.slice(0, i + 1), area.value]; i = pasos.length - 1; } };
    const ir = (d) => { anotar(); i = entre(i + d, 0, pasos.length - 1); area.value = pasos[i]; marcar(); };
    const atras = btn("pill", T("Deshacer", "Undo"), () => ir(-1)), adelante = btn("pill", T("Rehacer", "Redo"), () => ir(1));
    const grabar = btn("pill solid", T("Guardar", "Save"), async () => { const v = area.value.trim(); await onSave(v); base = area.value; marcar(); toast(T("Guardado", "Saved")); });
    area.oninput = () => { clearTimeout(t); t = setTimeout(() => { anotar(); marcar(); }, 350); marcar(); };
    if (abrir(nombre, () => area, { sucio: () => area.value !== base, botones: [atras, adelante, grabar] })) { marcar(); estado.textContent = T("Sin cambios", "No changes"); setTimeout(() => { atras.disabled = adelante.disabled = grabar.disabled = true; }); area.focus(); }
  }
  /** Columnas arrastrables. anchos: porcentajes iniciales. */
  function columnas(tabla, id, anchos) {
    const grupo = document.createElement("colgroup"), ths = [...tabla.rows[0].cells], cols = ths.map(() => document.createElement("col"));
    grupo.append(...cols); tabla.prepend(grupo);
    const aplicar = () => { const px = pref["col:" + id];
      cols.forEach((c, i) => (c.style.width = px ? px[i] + "px" : anchos[i] + "%"));
      tabla.style.width = px ? px.reduce((a, b) => a + b, 0) + "px" : "100%"; };
    const fijar = () => (pref["col:" + id] ??= ths.map((th) => Math.round(th.getBoundingClientRect().width)));
    const medir = (i, w) => { fijar()[i] = Math.round(entre(w, 60, 900)); aplicar(); };
    ths.forEach((th, i) => th.append(manija(T("Ancho de columna", "Column width"), (x) => medir(i, x - th.getBoundingClientRect().left),
      () => { delete pref["col:" + id]; aplicar(); }, (d) => medir(i, th.getBoundingClientRect().width + d))));
    aplicar();
  }
  function iniciar(usuario) {
    clave = "aira_ui:" + (usuario || "anon");
    try { pref = JSON.parse(localStorage.getItem(clave) ?? "{}") || {}; } catch { pref = {}; }
    preparar(); variable("--menu", pref.menu); variable("--vista", pref.vista); variable("--panel-w", pref.panel);
  }
  return { iniciar, abrir, cerrar, refrescar, editar, columnas, manijaVista, vista, anchoGuardado: () => !!pref.vista, abierto: () => actual?.nombre ?? null };
})();
