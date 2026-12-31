// Contactos sin identificar. Va directo al canal privado del consultorio; nada pasa por AIRA ni por un modelo.
const CATEGORIAS = [["paciente_confirmado", "Paciente"], ["paciente_potencial", "Candidato"], ["proveedor", "Proveedor"], ["comercial", "Contacto comercial"],
  ["institucion_medica", "Institución"], ["profesional_medico", "Profesional médico"], ["asociacion", "Asociación"], ["plataforma_servicio", "Notificación o plataforma"],
  ["administracion", "Administración"], ["personal_interno", "Cuenta interna"]];
export async function montar(raiz, privado, desde = 0) {
  const el = (t, texto) => { const e = document.createElement(t); if (texto != null) e.textContent = texto; return e; };
  const r = await privado({ accion: "pendientes", desde }).catch(() => null);
  if (!r?.contactos) return raiz.replaceChildren(el("p", "No pude leer el entorno privado."));
  const filas = r.contactos.map((c) => {
    const fila = el("div"), sel = el("select"), estado = el("span", "");
    fila.className = "fila";
    sel.append(el("option", "Dejar pendiente"));
    for (const [v, t] of CATEGORIAS) { const o = el("option", t); o.value = v; sel.append(o); }
    sel.onchange = async () => {
      sel.disabled = true;
      const x = await privado({ accion: "clasificar", codigo: c.codigo, categoria: sel.value }).catch(() => null);
      const ok = x?.resultados?.[0]?.ok === true;
      estado.textContent = ok ? "Guardado" : "No se guardó";
      sel.disabled = ok;
    };
    fila.append(el("span", `${c.nombre ?? "Sin nombre"} · ${c.origen ?? "—"} · ${c.ingreso ?? ""}`), sel, estado);
    return fila;
  });
  const pie = el("p");
  for (const [texto, d] of [["Anteriores", desde - 50], ["Siguientes", r.contactos.length === 50 ? desde + 50 : -1]])
    if (d >= 0) { const b = el("button", texto); b.onclick = () => montar(raiz, privado, d); pie.append(b); }
  raiz.replaceChildren(el("h2", "Contactos por clasificar"), ...(filas.length ? filas : [el("p", "No queda ninguno.")]), pie);
}
