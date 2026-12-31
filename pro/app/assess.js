// Pantallas de solo lectura. api(cuerpo) llama a POST /app/assess. Todo se escribe como texto: nada se interpreta como HTML.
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
const EN = { "Nombre": "Name", "Estado": "Status", "Próxima acción": "Next action", "Procedimiento": "Procedure", "Buscar por nombre": "Search by name", "Anteriores": "Previous", "Siguientes": "Next", "Bukret Assess · solo lectura": "Bukret Assess · read only",
  "Datos": "Details", "Teléfono": "Phone", "Correo": "Email", "Idioma": "Language", "Ciudad / país": "City / country", "Origen": "Source", "Ingreso": "Created", "Estado y seguimiento": "Status and follow-up", "Etapa": "Stage", "Subetapa": "Substage", "Prioridad": "Priority",
  "Vence": "Due", "Último contacto": "Last contact", "Consulta": "Consultation", "Presupuesto enviado": "Quote sent", "Vista médica": "Medical view", "Edad": "Age", "Peso (kg)": "Weight (kg)", "Talla (cm)": "Height (cm)", "IMC": "BMI", "Modelo": "Model",
  "Sin cálculo": "Not calculated", "Tabaquismo": "Smoking", "Hipertensión": "Hypertension", "Anticoagulantes": "Anticoagulants", "Inmunosupresores": "Immunosuppressants", "Cirugía previa": "Prior surgery", "Alergias": "Allergies", "Medicación": "Medication",
  "Factores Caprini": "Caprini factors", "Screening BDD": "BDD screening", "Puntaje": "Score", "Positivo": "Positive", "Evaluaciones": "Assessments", "Fotografías (no se muestran en esta fase)": "Photos (not shown at this stage)", "← Lista": "← List",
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

  async function lista(q = "", desde = 0) {
    const r = await api({ accion: "lista", q, desde });
    if (r.error) return error(r.error);
    const busca = el("input"); busca.placeholder = L("Buscar por nombre"); busca.value = q; busca.onchange = () => lista(busca.value);
    const t = el("table"), cab = el("tr");
    for (const h of ["Nombre", "Estado", "Próxima acción", "Procedimiento", "Bukret", "Caprini"]) cab.append(el("th", h));
    t.append(cab);
    for (const p of r.pacientes) {
      const tr = el("tr");
      for (const v of [p.lead_name, de(ESTADO, p.stage), p.next_action, de(PROC, p.procedure_interest), num(p.risk_score, 4), num(p.caprini, 0)]) { const td = el("td"); td.textContent = hay(v) ? v : "—"; td.title = td.textContent; tr.append(td); }
      tr.onclick = () => ficha(p.lead_id, q, desde);
      t.append(tr);
    }
    const pie = el("p", `${r.total ? desde + 1 : 0}–${desde + r.pacientes.length} ${en ? "of" : "de"} ${r.total}`);
    for (const [txt, a] of [["Anteriores", desde - 50], ["Siguientes", desde + 50]]) if (a >= 0 && a < r.total && a !== desde) { const b = el("button", txt); b.onclick = () => lista(q, a); pie.append(b); }
    const rejilla = el("div", null, "rejilla"); rejilla.append(t); columnas?.(t, "assess", [20, 16, 30, 14, 10, 10]);
    raiz.replaceChildren(el("h2", "Bukret Assess · solo lectura"), busca, rejilla, pie);
  }

  async function ficha(id, q, desde) {
    const r = await api({ accion: "paciente", id });
    if (r.error) return error(r.error);
    const p = r.paciente, e = r.evaluaciones[0], a = e?.respuestas ?? {}, s = r.puntajes.find((x) => x.evaluation_id === e?.evaluation_id), sg = r.seguimiento[0] ?? {};
    const titulo = el("h2"); titulo.textContent = p.lead_name;
    const nodos = [titulo,
      tarjeta("Datos", [["Teléfono", p.phone], ["Correo", p.email], ["Idioma", p.language], ["Ciudad / país", p.country_city], ["Origen", p.source_channel], ["Ingreso", fecha(p.created_at)]]),
      tarjeta("Estado y seguimiento", [["Etapa", de(ESTADO, sg.stage)], ["Subetapa", de(ESTADO, sg.substage)], ["Prioridad", sg.priority], ["Próxima acción", sg.next_action], ["Vence", fecha(sg.next_action_due_at)], ["Último contacto", fecha(sg.last_contact_at)], ["Consulta", fecha(sg.consultation_date)], ["Presupuesto enviado", fecha(sg.proposal_sent_at)]])];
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
      tarjeta("Fotografías (no se muestran en esta fase)", r.fotos.map((x) => [x.photo_type, x.cantidad])));
    const aparte = el("div", null, "assess"); aparte.append(...nodos);
    if (detalle?.(p.lead_name, aparte)) return; // ficha al costado, la lista queda donde estaba
    const volver = el("button", "← Lista"); volver.onclick = () => lista(q, desde);
    raiz.replaceChildren(volver, ...nodos);
  }
  return lista();
}
