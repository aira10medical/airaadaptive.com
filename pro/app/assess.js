// Pacientes y ficha. La edición aparece solo si el servidor la habilita. api(cuerpo) llama a POST /app/assess. Todo se escribe como texto: nada se interpreta como HTML.
// Traducciones solo de pantalla: los valores de la base no se tocan.
const PROC = { mamoplasty: ["Mamoplastia", "Breast surgery"], facelift: ["Lifting facial", "Facelift"], rhinoplasty: ["Rinoplastia", "Rhinoplasty"], abdominoplasty: ["Abdominoplastia", "Abdominoplasty"], lipo: ["Liposucción", "Liposuction"], other: ["Otro", "Other"] };
const RIESGO = { low: ["Bajo", "Low"], moderate: ["Moderado", "Moderate"], high: ["Alto", "High"] };
const ESTADO = { "aira_completed": ["Evaluación AIRA completa", "AIRA assessment done"], "Contactado": "Contacted", "Contactado por mail": "Contacted by email", "Contactado por Email": "Contacted by email",
  "Contactado por whatsapp": "Contacted on WhatsApp", "Contactado por WhatsApp": "Contacted on WhatsApp", "Contactado por Llamada": "Contacted by phone", "Consulta agendada": "Consultation booked", "Consulta confirmada": "Consultation confirmed",
  "Consulta realizada": "Consultation done", "Descartado": "Discarded", "Plan enviado": "Plan sent", "Plan en revisión": "Plan under review", "Cirugía realizada": "Surgery done", "Seña paga": "Deposit paid", "Seña recibida": "Deposit received",
  "Seña pendiente": "Deposit pending", "Desistió": "Withdrew", "Esperando su respuesta": "Awaiting their reply", "Esperando respuesta": "Awaiting reply", "Post-consulta": "After consultation", "Caso cerrado": "Case closed",
  "Logística en curso": "Logistics in progress", "No contesta": "No answer", "Sin contactar": "Not contacted", "Datos incompletos": "Incomplete data", "Fotos recibidas": "Photos received", "Evaluando presupuesto": "Reviewing quote",
  "Evaluando fechas": "Reviewing dates", "Evaluando procedimiento": "Reviewing procedure", "Avanza con otro profesional": "Going with another surgeon", "Fecha quirúrgica confirmada": "Surgery date confirmed", "Testimonio solicitado": "Testimonial requested",
  "Control 1 semana": "1-week check", "Control 1 mes": "1-month check", "Control 3 meses": "3-month check" };
// Mismos valores que ya usa Bukret Assess; la base vuelve a validar la etapa.
const ETAPAS = ["Contactado", "Contactado por mail", "Contactado por whatsapp", "Esperando su respuesta", "Consulta agendada", "Post-consulta", "Plan enviado", "Seña paga", "Logística en curso", "Cirugía realizada", "Desistió", "Descartado", "Caso cerrado"];
const SUBETAPAS = ["Avanza con otro profesional", "Consulta confirmada", "Consulta realizada", "Contactado por Email", "Contactado por Llamada", "Contactado por WhatsApp", "Control 1 mes", "Control 1 semana", "Control 3 meses", "Datos incompletos", "Esperando respuesta", "Evaluando fechas", "Evaluando presupuesto", "Evaluando procedimiento", "Fecha quirúrgica confirmada", "Fotos recibidas", "No contesta", "Plan en revisión", "Plan enviado", "Seña pendiente", "Seña recibida", "Sin contactar", "Testimonio solicitado"];
const CANALES = ["whatsapp", "instagram", "mail", "web", "aira", "presencial", "telefono", "referido", "cliengo", "otro"];
const ERRORES = { ficha_cambiada: "otra persona la modificó; abrila de nuevo", etapa_invalida: "etapa no válida", motivo_requerido: "falta el motivo", fecha: "la fecha no puede ser pasada", accion_requerida: "falta la acción", campo_no_permitido: "ese campo no se edita", solo_direccion: "solo dirección puede hacerlo", falta_contacto: "falta un teléfono o un correo", nombre: "falta el nombre" };
const EN = { "Nombre": "Name", "Estado": "Status", "Próxima acción": "Next action", "Procedimiento": "Procedure", "Buscar por nombre, teléfono o correo": "Search by name, phone or email", "Pacientes": "Patients", "Canal": "Channel", "Fotos": "Photos", "Con fotos": "With photos", "Sin fotos": "Without photos", "Desde": "From", "Hasta": "To", "Llamar": "Call", "Editar": "Edit", "Guardar": "Save", "Etapa y motivo": "Stage and reason", "Motivo del cambio": "Reason for the change", "Programar próxima acción": "Schedule next action", "Qué hay que hacer": "What needs doing", "Nueva nota": "New note", "Datos de contacto": "Contact details", "Nombre completo": "Full name", "Guardado.": "Saved.", "No se pudo guardar: ": "Could not save: ", "Contacto": "Contact", "Escribí el mensaje": "Write the message", "Abrir en WhatsApp": "Open in WhatsApp", "Abrir en correo": "Open in email", "Mensaje": "Message", "Exportar": "Export", "Nuevo paciente": "New patient", "Ya existía una ficha con ese contacto.": "A record with that contact already existed.", "Faltan datos": "Missing data", "Elegibilidad sugerida": "Suggested eligibility", "Horas máximas": "Max hours", "Admite combinar": "Combination allowed", "Resumen": "Summary", "Revisión médica": "Physician review", "Recomendaciones clínicas": "Clinical recommendations", "Ver fotografías": "View photos", "No se pudieron abrir.": "Could not open them.", "Recalcular Bukret Score": "Recalculate Bukret Score", "No se pudo recalcular": "Could not recalculate", "Imprimir informe": "Print report", "Anteriores": "Previous", "Siguientes": "Next", "Bukret Assess · solo lectura": "Bukret Assess · read only",
  "Enviar WhatsApp desde AIRA": "Send WhatsApp from AIRA", "Enviar correo desde AIRA": "Send email from AIRA", "Asunto": "Subject", "Tocá de nuevo para enviar": "Tap again to send", "Enviado.": "Sent.", "No se envió: ": "Not sent: ", "Ver estado": "Check status",
  "Agenda": "Schedule", "Vencidas": "Overdue", "Hoy": "Today", "Próximos 7 días": "Next 7 days", "Cargar fotografía": "Upload photo", "Toma": "View", "Frente": "Front", "Perfil izquierdo": "Left profile", "Perfil derecho": "Right profile", "Subir": "Upload", "Fotografía guardada.": "Photo saved.", "Elegí una imagen JPG o PNG de hasta 10 MB.": "Choose a JPG or PNG image up to 10 MB.", "No se pudo subir la fotografía.": "Could not upload the photo.", "Historial": "History",
  "Datos": "Details", "Teléfono": "Phone", "Correo": "Email", "Idioma": "Language", "Ciudad / país": "City / country", "Origen": "Source", "Ingreso": "Created", "Estado y seguimiento": "Status and follow-up", "Etapa": "Stage", "Subetapa": "Substage", "Prioridad": "Priority",
  "Vence": "Due", "Último contacto": "Last contact", "Consulta": "Consultation", "Presupuesto enviado": "Quote sent", "Vista médica": "Medical view", "Edad": "Age", "Peso (kg)": "Weight (kg)", "Talla (cm)": "Height (cm)", "IMC": "BMI", "Modelo": "Model",
  "Sin cálculo": "Not calculated", "Tabaquismo": "Smoking", "Hipertensión": "Hypertension", "Anticoagulantes": "Anticoagulants", "Inmunosupresores": "Immunosuppressants", "Cirugía previa": "Prior surgery", "Alergias": "Allergies", "Medicación": "Medication",
  "Factores Caprini": "Caprini factors", "Screening BDD": "BDD screening", "Puntaje": "Score", "Positivo": "Positive", "Evaluaciones": "Assessments", "Fotografías": "Photos", "← Lista": "← List",
  "Sí": "Yes", "Esta cuenta no tiene acceso.": "This account has no access.", "No se pudo leer Bukret Assess. Probá de nuevo.": "Could not read Bukret Assess. Please try again.",
  "Antropometría marcada para revisión: no usar el puntaje sin verificarla.": "Body measurements flagged for review: do not use the score until verified." };

export function montar(raiz, api, { lang = "es", columnas, detalle } = {}) {
  const en = lang === "en", L = (v) => (en ? EN[v] ?? v : v);
  const de = (mapa, v) => { const x = mapa[v]; return Array.isArray(x) ? x[en ? 1 : 0] : en && x ? x : v; };
  const el = (t, texto, cls) => { const e = document.createElement(t); if (texto != null) e.textContent = L(texto); if (cls) e.className = cls; return e; };
  const hay = (v) => v !== null && v !== undefined && v !== "";
  const fecha = (v) => (hay(v) ? new Date(v).toLocaleDateString(en ? "en-GB" : "es-AR", { timeZone: "America/Argentina/Buenos_Aires" }) : "—");
  const num = (v, d = 2) => (hay(v) ? Number(v).toLocaleString(en ? "en-US" : "es-AR", { maximumFractionDigits: d }) : "—");
  const si = (v) => (v === true ? L("Sí") : v === false ? "No" : "—");
  const tarjeta = (titulo, filas) => {
    const c = el("section", null, "tarjeta"); c.append(el("h3", titulo));
    for (const [k, v] of filas) { const f = el("div", null, "fila"); const x = el("b"); x.textContent = hay(v) ? String(v) : "—"; f.append(el("span", k), x); c.append(f); }
    return c;
  };
  const error = (e) => raiz.replaceChildren(el("p", e === "forbidden" ? "Esta cuenta no tiene acceso." : "No se pudo leer Bukret Assess. Probá de nuevo.", "aviso"));

  // Contacto a un clic: solo enlaces del propio dispositivo, nada se envía desde acá.
  const contacto = (p) => {
    const c = el("span", null, "contacto"), cifras = String(p.phone ?? "").replace(/\D/g, "");
    const a = (txt, href) => { const x = el("a", txt); x.href = href; x.target = "_blank"; x.rel = "noopener noreferrer"; x.onclick = (ev) => ev.stopPropagation(); c.append(x); };
    if (cifras.length >= 8) { a("Llamar", `tel:+${cifras}`); a("WhatsApp", `https://wa.me/${cifras}`); }
    if (/^[^\s@?&]+@[^\s@?&]+$/.test(p.email ?? "")) a("Correo", `mailto:${p.email}`);
    return c;
  };
  // Preparar un mensaje desde la ficha: se abre en WhatsApp o en el correo y lo envía la persona.
  const ENVIO = { fuera_de_ventana_24h: "no escribió en las últimas 24 horas y WhatsApp no permite texto libre", sin_ficha: "el número no tiene ficha", numero_ambiguo: "el número está en más de una ficha", interlocutor_no_asistencial: "el contacto está clasificado como no paciente", ya_enviado: "ese mensaje ya se había enviado", envio_inactivo: "el envío está apagado", contact_opted_out: "pidió no recibir mensajes", not_connected: "el correo no está conectado" };
  const mensaje = (p) => {
    const cifras = String(p.phone ?? "").replace(/\D/g, ""), correo = /^[^\s@?&]+@[^\s@?&]+$/.test(p.email ?? "") ? p.email : "";
    const caja = el("section", null, "tarjeta edicion"), texto = el("textarea"), fila = el("form");
    texto.rows = 3; texto.placeholder = L("Escribí el mensaje"); texto.setAttribute("aria-label", L("Escribí el mensaje"));
    const boton = (etiqueta, url) => { const b = el("button", etiqueta); b.type = "button"; b.onclick = () => texto.value.trim() && window.open(url(encodeURIComponent(texto.value.trim())), "_blank", "noopener,noreferrer"); fila.append(b); };
    fila.append(texto);
    if (cifras.length >= 8) boton("Abrir en WhatsApp", (t) => `https://wa.me/${cifras}?text=${t}`);
    if (correo) boton("Abrir en correo", (t) => `mailto:${correo}?body=${t}`);
    const aviso = el("p", null, "aviso"), asunto = el("input"); aviso.setAttribute("role", "status");
    asunto.placeholder = L("Asunto"); asunto.setAttribute("aria-label", L("Asunto"));
    const directo = (etiqueta, mandar) => {
      const b = el("button", etiqueta); b.type = "button"; let listo = null;
      b.onclick = async () => {
        const t = texto.value.trim(); if (!t) return;
        if (listo !== t) { listo = t; b.textContent = L("Tocá de nuevo para enviar"); return; } // el texto confirmado es el que sale
        listo = null; b.disabled = true;
        const res = await mandar(t);
        b.disabled = false; b.textContent = L(etiqueta);
        aviso.textContent = res.ok ? `${L("Enviado.")} ${res.estado ?? ""}` : L("No se envió: ") + (ENVIO[res.error] ?? res.error ?? "");
      };
      fila.append(b);
    };
    if (cifras.length >= 8) directo("Enviar WhatsApp desde AIRA", (t) => api({ accion: "wa", paso: "enviar", para: cifras, texto: t }));
    if (correo && p.correo_propio) { fila.append(asunto); directo("Enviar correo desde AIRA", (t) => api({ accion: "correo", para: correo, asunto: asunto.value, texto: t })); }
    caja.append(el("h3", "Mensaje"), fila, aviso);
    return cifras.length >= 8 || correo ? [caja] : [];
  };
  const opciones = (etiqueta, valores, actual, nombre = (v) => v) => {
    const s = el("select"); s.setAttribute("aria-label", L(etiqueta));
    for (const v of ["", ...valores]) { const o = el("option"); o.value = v; o.textContent = v ? nombre(v) : L(etiqueta); s.append(o); }
    s.value = actual ?? ""; return s;
  };
  let vista = { q: "", desde: 0, filtros: {}, orden: "created_at", sentido: "desc" };

  async function lista(cambio = {}) {
    vista = { ...vista, ...cambio };
    const { q, desde, filtros, orden, sentido } = vista;
    const r = await api({ accion: "lista", q, desde, filtros, orden, sentido });
    if (r.error) return error(r.error);
    const busca = el("input"); busca.type = "search"; busca.placeholder = L("Buscar por nombre, teléfono o correo"); busca.value = q; busca.onchange = () => lista({ q: busca.value, desde: 0 });
    const barra = el("div", null, "filtros"); barra.append(busca);
    const poner = (k, nodo) => { nodo.onchange = () => lista({ filtros: { ...filtros, [k]: nodo.value }, desde: 0 }); barra.append(nodo); };
    poner("stage", opciones("Etapa", ETAPAS, filtros.stage, (v) => de(ESTADO, v)));
    poner("substage", opciones("Subetapa", SUBETAPAS, filtros.substage, (v) => de(ESTADO, v)));
    poner("procedimiento", opciones("Procedimiento", Object.keys(PROC), filtros.procedimiento, (v) => de(PROC, v)));
    poner("canal", opciones("Canal", CANALES, filtros.canal));
    poner("agenda", opciones("Agenda", ["vencidas", "hoy", "semana"], filtros.agenda, (v) => L({ vencidas: "Vencidas", hoy: "Hoy", semana: "Próximos 7 días" }[v])));
    poner("fotos", opciones("Fotos", ["si", "no"], filtros.fotos, (v) => L(v === "si" ? "Con fotos" : "Sin fotos")));
    for (const [k, txt] of [["ingreso_desde", "Desde"], ["ingreso_hasta", "Hasta"]]) { const i = el("input"); i.type = "date"; i.title = L(txt); i.setAttribute("aria-label", L(txt)); i.value = filtros[k] ?? ""; poner(k, i); }
    const columnasVista = [["Nombre", "lead_name", (p) => p.lead_name], ["Contacto", null, null], ["Estado", "stage", (p) => de(ESTADO, p.stage)], ["Próxima acción", "next_action_due_at", (p) => p.next_action],
      ["Procedimiento", "procedure_interest", (p) => de(PROC, p.procedure_interest)],
      ...(r.director === false ? [] : [["Bukret", "risk_score", (p) => num(p.risk_score, 4)], ["Caprini", "caprini", (p) => num(p.caprini, 0)]])];
    const t = el("table"), cab = el("tr");
    for (const [h, col] of columnasVista) {
      const th = el("th", h);
      if (col) { if (col === orden) th.setAttribute("aria-sort", sentido === "asc" ? "ascending" : "descending"); th.onclick = () => lista({ orden: col, sentido: col === orden && sentido === "asc" ? "desc" : "asc", desde: 0 }); }
      cab.append(th);
    }
    t.append(cab);
    for (const p of r.pacientes) {
      const tr = el("tr");
      for (const [, col, valor] of columnasVista) {
        const td = el("td");
        if (!col) td.append(contacto(p)); else { const v = valor(p); td.textContent = hay(v) ? v : "—"; td.title = td.textContent; }
        tr.append(td);
      }
      tr.onclick = () => ficha(p.lead_id);
      t.append(tr);
    }
    const pie = el("p", `${r.total ? desde + 1 : 0}–${desde + r.pacientes.length} ${en ? "of" : "de"} ${r.total}`);
    for (const [txt, d] of [["Anteriores", desde - 50], ["Siguientes", desde + 50]]) if (d >= 0 && d < r.total && d !== desde) { const b = el("button", txt); b.onclick = () => lista({ desde: d }); pie.append(b); }
    const rejilla = el("div", null, "rejilla"); rejilla.append(t); columnas?.(t, "pacientes", r.director === false ? [22, 26, 16, 20, 16] : [15, 23, 13, 20, 15, 7, 7]);
    const extras = [];
    if (r.director) { const b = el("button", "Exportar"); b.onclick = () => exportar(); barra.append(b); }
    if (r.puede_escribir) { const b = el("button", "Nuevo paciente"), lugar = el("div"); b.onclick = () => lugar.replaceChildren(nuevo()); barra.append(b); extras.push(lugar); }
    raiz.replaceChildren(el("h2", "Pacientes"), barra, ...extras, rejilla, pie);
  }

  // Alta: si ya hay una ficha con ese teléfono o correo, se abre esa en vez de crear otra.
  const nuevo = () => {
    const f = el("form", null, "tarjeta filtros"), aviso = el("p", null, "aviso"), b = el("button", "Guardar"); aviso.setAttribute("role", "status");
    const campos = ["lead_name", "phone", "email"].map((k, i) => { const n = el("input"), t = ["Nombre completo", "Teléfono", "Correo"][i]; n.name = k; n.placeholder = L(t); n.setAttribute("aria-label", L(t)); return n; });
    f.append(...campos, b, aviso);
    f.onsubmit = async (ev) => {
      ev.preventDefault(); b.disabled = true;
      const res = await api({ accion: "escribir", cambio: "alta", datos: Object.fromEntries(campos.map((c) => [c.name, c.value])) });
      b.disabled = false;
      if (res.ok) return ficha(res.id, "Guardado.");
      if (res.error === "ya_existe") return ficha(res.id, "Ya existía una ficha con ese contacto.");
      aviso.textContent = L("No se pudo guardar: ") + (ERRORES[res.error] ?? res.error);
    };
    return f;
  };
  // Descarga de contacto y estado, sin datos clínicos. El servidor solo entrega la lista completa al director.
  const exportar = async () => {
    const r = await api({ accion: "lista", ...vista, desde: 0, exportar: true });
    if (r.error) return error(r.error);
    const cols = ["lead_name", "phone", "email", "stage", "substage", "procedure_interest", "next_action", "source_channel", "created_at"];
    const celda = (v) => { const s = String(v ?? ""); return `"${(/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replaceAll('"', '""')}"`; };
    const a = el("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + [cols, ...r.pacientes.map((p) => cols.map((c) => p[c]))].map((f) => f.map(celda).join(",")).join("\r\n")], { type: "text/csv" }));
    a.download = "pacientes.csv"; a.click(); URL.revokeObjectURL(a.href);
  };

  // Cada bloque guarda solo lo suyo; el servidor decide quién puede y deja el rastro.
  const edicion = (id, p, sg) => {
    const caja = el("section", null, "tarjeta edicion"); caja.append(el("h3", "Editar"));
    const aviso = el("p", null, "aviso"); aviso.setAttribute("role", "status");
    const campo = (etiqueta, tipo = "text", valor = "") => { const i = el("input"); i.type = tipo; i.placeholder = L(etiqueta); i.setAttribute("aria-label", L(etiqueta)); i.value = valor ?? ""; return i; };
    const bloque = (titulo, campos, armar) => {
      const f = el("form"), b = el("button", "Guardar"); f.append(el("h4", titulo), ...campos, b);
      f.onsubmit = async (ev) => {
        ev.preventDefault();
        const [cambio, datos] = armar(); if (!datos) return;
        b.disabled = true;
        const res = await api({ accion: "escribir", id, cambio, datos });
        b.disabled = false;
        if (res.ok) return ficha(id, "Guardado.");
        aviso.textContent = L("No se pudo guardar: ") + (ERRORES[res.error] ?? res.error);
      };
      caja.append(f);
    };
    const etapa = opciones("Etapa", ETAPAS, sg.stage, (v) => de(ESTADO, v)), motivo = campo("Motivo del cambio");
    bloque("Etapa y motivo", [etapa, motivo], () => ["etapa", etapa.value ? { etapa: etapa.value, motivo: motivo.value } : null]);
    const dia = campo("Vence", "date"), accion = campo("Qué hay que hacer", "text", sg.next_action);
    bloque("Programar próxima acción", [dia, accion], () => ["seguimiento", dia.value ? { fecha: dia.value, accion: accion.value } : null]);
    const nota = campo("Nueva nota");
    bloque("Nueva nota", [nota], () => ["nota", nota.value.trim() ? { texto: nota.value } : null]);
    const datos = [["lead_name", "Nombre completo", p.lead_name], ["phone", "Teléfono", p.phone], ["email", "Correo", p.email], ["country_city", "Ciudad / país", p.country_city]].map(([k, txt, v]) => [k, campo(txt, "text", v), v ?? ""]);
    const sub = opciones("Subetapa", SUBETAPAS, sg.substage, (v) => de(ESTADO, v)); datos.push(["substage", sub, sub.value]);
    bloque("Datos de contacto", datos.map((d) => d[1]), () => {
      const cambios = Object.fromEntries(datos.filter(([, i, antes]) => i.value !== antes).map(([k, i]) => [k, i.value])); // solo lo tocado
      return ["ficha", Object.keys(cambios).length ? cambios : null];
    });
    caja.append(aviso);
    return caja;
  };

  // Bloques de dirección. Los resultados son los que ya calculó Bukret Assess; un dato que falta se muestra como faltante, nunca como negativo.
  const medicina = (id, r, e) => {
    const nodos = [], a = e?.respuestas ?? {};
    const faltan = e ? [["Edad", e.age], ["Peso (kg)", e.weight_kg], ["Talla (cm)", e.height_cm], ["Tabaquismo", a.smoking_status], ["Caprini", a.caprini_total]].filter(([, v]) => !hay(v)).map(([k]) => L(k)) : [];
    if (faltan.length) { const p = el("p", null, "aviso"); p.textContent = `${L("Faltan datos")}: ${faltan.join(", ")}`; nodos.push(p); }
    const el0 = r.elegibilidad.find((x) => x.evaluation_id === e?.evaluation_id);
    if (el0) nodos.push(tarjeta("Elegibilidad sugerida", [["Estado", el0.eligibility_status], ["Horas máximas", el0.max_surgery_hours], ["Admite combinar", si(el0.combination_allowed)], ["Resumen", el0.clinical_summary], ["Revisión médica", el0.physician_review_status], ["Modelo", el0.algorithm_version]]));
    const recs = r.recomendaciones.filter((x) => x.evaluation_id === e?.evaluation_id);
    if (recs.length) nodos.push(tarjeta("Recomendaciones clínicas", recs.map((x) => [x.priority ?? "—", x.recommendation])));
    const caja = el("section", null, "tarjeta"), aviso = el("p", null, "aviso"), galeria = el("div", null, "galeria");
    const boton = (txt, hacer) => { const b = el("button", txt); b.onclick = async () => { b.disabled = true; await hacer(); b.disabled = false; }; caja.append(b); };
    if (r.fotos.length) boton("Ver fotografías", async () => {
      const f = await api({ accion: "fotos", id });
      if (f.error) return void (aviso.textContent = L("No se pudieron abrir."));
      galeria.replaceChildren(...f.fotos.filter((x) => x.url).map((x) => { const l = el("a"), i = el("img"); l.href = i.src = x.url; l.target = "_blank"; l.rel = "noopener noreferrer"; i.alt = x.tipo; i.title = `${x.tipo} · ${fecha(x.fecha)}`; l.append(i); return l; }));
    });
    if (e && r.puede_escribir) boton("Recalcular Bukret Score", async () => {
      const c = await api({ accion: "recalcular", id, evaluation_id: e.evaluation_id });
      if (c.ok) return ficha(id, "Guardado.");
      aviso.textContent = `${L("No se pudo recalcular")}: ${c.codigo ?? c.error}`;
    });
    // Informe: lo que está en pantalla, impreso o guardado como PDF por el navegador.
    boton("Imprimir informe", async () => { document.body.classList.add("informe"); window.print(); document.body.classList.remove("informe"); });
    caja.append(aviso, galeria); nodos.push(caja);
    return nodos;
  };

  // La imagen va directo del dispositivo al depósito privado del consultorio; AIRA no la recibe.
  const subida = (id) => {
    const f = el("form", null, "tarjeta filtros"), aviso = el("p", null, "aviso"), b = el("button", "Subir"), archivo = el("input"); aviso.setAttribute("role", "status");
    archivo.type = "file"; archivo.accept = "image/jpeg,image/png"; archivo.setAttribute("aria-label", L("Cargar fotografía"));
    const toma = opciones("Toma", ["front", "left", "right"], "", (v) => L({ front: "Frente", left: "Perfil izquierdo", right: "Perfil derecho" }[v]));
    f.append(el("h3", "Cargar fotografía"), toma, archivo, b, aviso);
    f.onsubmit = async (ev) => {
      ev.preventDefault();
      const img = archivo.files[0];
      if (!toma.value || !img || !["image/jpeg", "image/png"].includes(img.type) || img.size > 10485760) return void (aviso.textContent = L("Elegí una imagen JPG o PNG de hasta 10 MB."));
      b.disabled = true;
      const base = { accion: "foto", id, tipo: toma.value, mime: img.type };
      const r = await api(base);
      const puesta = r.ok && (await fetch(r.url, { method: "PUT", headers: { "content-type": img.type }, body: img }).catch(() => null))?.ok;
      const fin = puesta && await api({ ...base, archivo: r.archivo });
      b.disabled = false;
      if (fin?.ok) return ficha(id, "Fotografía guardada.");
      aviso.textContent = L("No se pudo subir la fotografía.");
    };
    return f;
  };

  async function ficha(id, hecho) {
    const r = await api({ accion: "paciente", id });
    if (r.error) return error(r.error);
    const p = r.paciente, e = r.evaluaciones[0], a = e?.respuestas ?? {}, s = r.puntajes.find((x) => x.evaluation_id === e?.evaluation_id), sg = r.seguimiento[0] ?? {};
    const titulo = el("h2"); titulo.textContent = p.lead_name;
    const nodos = [titulo, contacto(p), ...(hecho ? [el("p", hecho)] : []),
      tarjeta("Datos", [["Teléfono", p.phone], ["Correo", p.email], ["Idioma", p.language], ["Ciudad / país", p.country_city], ["Origen", p.source_channel], ["Ingreso", fecha(p.created_at)]]),
      tarjeta("Estado y seguimiento", [["Etapa", de(ESTADO, sg.stage)], ["Subetapa", de(ESTADO, sg.substage)], ["Prioridad", sg.priority], ["Próxima acción", sg.next_action], ["Vence", fecha(sg.next_action_due_at)], ["Último contacto", fecha(sg.last_contact_at)], ["Consulta", fecha(sg.consultation_date)], ["Presupuesto enviado", fecha(sg.proposal_sent_at)]])];
    nodos.push(...mensaje({ ...p, correo_propio: r.director }));
    if (r.carga) nodos.push(subida(id));
    if (r.puede_escribir) nodos.push(edicion(id, p, sg));
    if (e) {
      const medica = tarjeta("Vista médica", [["Procedimiento", de(PROC, e.procedure_interest)], ["Edad", num(e.age, 0)], ["Peso (kg)", num(e.weight_kg, 1)], ["Talla (cm)", num(e.height_cm, 1)], ["IMC", num(s?.bmi, 1)],
        ["Bukret Score", s ? `${num(s.risk_score, 4)} · ${de(RIESGO, s.risk_level) ?? ""}` : "Sin cálculo"], ["Modelo", s?.model_version],
        ["Caprini", num(s?.caprini ?? a.caprini_total, 0)], ["Tabaquismo", s?.smoking ?? a.smoking_status], ["Hipertensión", si(a.hypertension)], ["Diabetes", si(a.diabetes)],
        ["Anticoagulantes", si(a.anticoagulants)], ["Inmunosupresores", si(a.immunosuppressants)], ["Cirugía previa", si(a.prior_surgery)],
        ["Alergias", a.allergies_text], ["Medicación", a.medications_text], ["Factores Caprini", (a.caprini_factors ?? []).join(", ")]]);
      if (a.anthropometry_check) medica.prepend(el("p", "Antropometría marcada para revisión: no usar el puntaje sin verificarla.", "aviso"));
      nodos.push(medica, tarjeta("Screening BDD", [["Pregunta 1", si(a.bdd_q1)], ["Pregunta 2", si(a.bdd_q2)], ["Pregunta 3", si(a.bdd_q3)], ["Pregunta 5", si(a.bdd_q5)], ["Puntaje", num(a.bddq_core_score, 0)], ["Estado", a.bddq_status], ["Positivo", si(a.bddq_final_positive)]]));
    }
    nodos.push(tarjeta("Evaluaciones", r.evaluaciones.map((x) => [fecha(x.created_at), de(PROC, x.procedure_interest)])),
      tarjeta("Fotografías", r.fotos.map((x) => [x.photo_type, x.cantidad])));
    if (r.historial?.length) nodos.push(tarjeta("Historial", r.historial.map((x) => [fecha(x.event_at), [x.event_type, x.actor, x.notes].filter(Boolean).join(" · ")])));
    if (r.medico) nodos.splice(hecho ? 3 : 2, 0, ...medicina(id, r, e)); // arriba: faltantes, elegibilidad y acciones
    const aparte = el("div", null, "assess"); aparte.append(...nodos);
    if (detalle?.(p.lead_name, aparte)) return; // ficha al costado, la lista queda donde estaba
    const volver = el("button", "← Lista"); volver.onclick = () => lista();
    raiz.replaceChildren(volver, ...nodos);
  }
  return lista();
}
