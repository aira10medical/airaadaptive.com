// Pantallas de solo lectura. api(cuerpo) llama a POST /app/assess. Todo se escribe como texto: nada se interpreta como HTML.
export function montar(raiz, api) {
  const el = (t, texto, cls) => { const e = document.createElement(t); if (texto != null) e.textContent = texto; if (cls) e.className = cls; return e; };
  const hay = (v) => v !== null && v !== undefined && v !== "";
  const fecha = (v) => (hay(v) ? new Date(v).toLocaleDateString("es-AR", { timeZone: "America/Argentina/Buenos_Aires" }) : "—");
  const num = (v, d = 2) => (hay(v) ? Number(v).toLocaleString("es-AR", { maximumFractionDigits: d }) : "—");
  const si = (v) => (v === true ? "Sí" : v === false ? "No" : "—");
  const tarjeta = (titulo, filas) => {
    const c = el("section", null, "tarjeta"); c.append(el("h3", titulo));
    for (const [k, v] of filas) { const f = el("div", null, "fila"); f.append(el("span", k), el("b", hay(v) ? String(v) : "—")); c.append(f); }
    return c;
  };
  const error = (e) => raiz.replaceChildren(el("p", e === "forbidden" ? "Esta cuenta no tiene acceso." : "No se pudo leer Bukret Assess. Probá de nuevo.", "aviso"));

  async function lista(q = "", desde = 0) {
    const r = await api({ accion: "lista", q, desde });
    if (r.error) return error(r.error);
    const busca = el("input"); busca.placeholder = "Buscar por nombre"; busca.value = q; busca.onchange = () => lista(busca.value);
    const t = el("table"), cab = el("tr");
    for (const h of ["Nombre", "Estado", "Próxima acción", "Procedimiento", "Bukret", "Caprini"]) cab.append(el("th", h));
    t.append(cab);
    for (const p of r.pacientes) {
      const tr = el("tr");
      for (const v of [p.lead_name, p.stage, p.next_action, p.procedure_interest, num(p.risk_score, 4), num(p.caprini, 0)]) tr.append(el("td", hay(v) ? v : "—"));
      tr.onclick = () => ficha(p.lead_id, q, desde);
      t.append(tr);
    }
    const pie = el("p", `${r.total ? desde + 1 : 0}–${desde + r.pacientes.length} de ${r.total}`);
    for (const [txt, a] of [["Anteriores", desde - 50], ["Siguientes", desde + 50]]) if (a >= 0 && a < r.total && a !== desde) { const b = el("button", txt); b.onclick = () => lista(q, a); pie.append(b); }
    raiz.replaceChildren(el("h2", "Bukret Assess · solo lectura"), busca, t, pie);
  }

  async function ficha(id, q, desde) {
    const r = await api({ accion: "paciente", id });
    if (r.error) return error(r.error);
    const p = r.paciente, e = r.evaluaciones[0], a = e?.respuestas ?? {}, s = r.puntajes.find((x) => x.evaluation_id === e?.evaluation_id), sg = r.seguimiento[0] ?? {};
    const volver = el("button", "← Lista"); volver.onclick = () => lista(q, desde);
    const nodos = [volver, el("h2", p.lead_name),
      tarjeta("Datos", [["Teléfono", p.phone], ["Correo", p.email], ["Idioma", p.language], ["Ciudad / país", p.country_city], ["Origen", p.source_channel], ["Ingreso", fecha(p.created_at)]]),
      tarjeta("Estado y seguimiento", [["Etapa", sg.stage], ["Subetapa", sg.substage], ["Prioridad", sg.priority], ["Próxima acción", sg.next_action], ["Vence", fecha(sg.next_action_due_at)], ["Último contacto", fecha(sg.last_contact_at)], ["Consulta", fecha(sg.consultation_date)], ["Presupuesto enviado", fecha(sg.proposal_sent_at)]])];
    if (e) {
      const medica = tarjeta("Vista médica", [["Procedimiento", e.procedure_interest], ["Edad", num(e.age, 0)], ["Peso (kg)", num(e.weight_kg, 1)], ["Talla (cm)", num(e.height_cm, 1)], ["IMC", num(s?.bmi, 1)],
        ["Bukret Score", s ? `${num(s.risk_score, 4)} · ${s.risk_level ?? ""}` : "Sin cálculo"], ["Modelo", s?.model_version],
        ["Caprini", num(s?.caprini ?? a.caprini_total, 0)], ["Tabaquismo", s?.smoking ?? a.smoking_status], ["Hipertensión", si(a.hypertension)], ["Diabetes", si(a.diabetes)],
        ["Anticoagulantes", si(a.anticoagulants)], ["Inmunosupresores", si(a.immunosuppressants)], ["Cirugía previa", si(a.prior_surgery)],
        ["Alergias", a.allergies_text], ["Medicación", a.medications_text], ["Factores Caprini", (a.caprini_factors ?? []).join(", ")]]);
      if (a.anthropometry_check) medica.prepend(el("p", "Antropometría marcada para revisión: no usar el puntaje sin verificarla.", "aviso"));
      nodos.push(medica, tarjeta("Screening BDD", [["Pregunta 1", si(a.bdd_q1)], ["Pregunta 2", si(a.bdd_q2)], ["Pregunta 3", si(a.bdd_q3)], ["Pregunta 5", si(a.bdd_q5)], ["Puntaje", num(a.bddq_core_score, 0)], ["Estado", a.bddq_status], ["Positivo", si(a.bddq_final_positive)]]));
    }
    nodos.push(tarjeta("Evaluaciones", r.evaluaciones.map((x) => [fecha(x.created_at), x.procedure_interest])),
      tarjeta("Fotografías (no se muestran en esta fase)", r.fotos.map((x) => [x.photo_type, x.cantidad])));
    raiz.replaceChildren(...nodos);
  }
  return lista();
}
