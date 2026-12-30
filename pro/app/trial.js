// Prueba gratuita: la misma aplicación, con datos ficticios que viven solo en esta pestaña.
// Nada de acá lee ni escribe datos reales. Lo único que sale a la red es la adaptación (/demo) y la voz (/demo/voice).
window.AiraTrial = (function () {
  "use strict";
  var BASE = "https://xdofwnncvhgdcsxlslci.supabase.co/functions/v1/aira-pro", NEAR = "?forceFunctionRegion=us-east-1";
  var en = false, talk = {}, adapted = false;
  var L = function (es, eng) { return en ? eng : es; };
  var at = function (days, hour, min) { var d = new Date(); d.setDate(d.getDate() + days); d.setHours(hour, min || 0, 0, 0); return d.toISOString(); };
  var db = null, seq = 100;

  function seed(profile, name) {
    var svc = profile.services === "Tratamientos" ? [L("Tratamiento inicial", "First treatment"), L("Control", "Follow-up visit")]
      : profile.services === "Productos" ? [L("Pedido habitual", "Regular order"), L("Novedad del mes", "New arrival")]
      : [L("Servicio principal", "Main service"), L("Primera consulta", "First meeting")];
    var names = en ? ["Emma Carter", "Liam Brooks", "Olivia Reed", "Noah Hayes"] : ["María López", "Juan Pérez", "Carla Gómez", "Diego Ruiz"];
    var stages = ["consulta", "evaluación", "presupuesto", "reservado"];
    var patients = names.map(function (n, i) { return { id: "d" + i, name: n, contact: "", interest: svc[i % 2], stage: stages[i], updated_at: at(-i, 10),
      next_step: [L("Enviar propuesta", "Send proposal"), L("Llamar para coordinar", "Call to schedule"), L("Hacer seguimiento", "Follow up"), ""][i], notes: L("Ficha de demostración", "Demo record") }; });
    var appts = [[0, 10, 0], [0, 15, 1], [1, 11, 2], [2, 17, 3]].map(function (x, i) { return { id: "a" + i, patient: names[x[2]], starts_at: at(x[0], x[1]), kind: svc[i % 2], status: "reservado", confirmed: i === 0, amount: 30 + i * 10, currency: "USD" }; });
    var msgs = [
      { id: "m1", sender: names[1], channel: "WhatsApp", body: L("Hola, ¿tienen lugar esta semana?", "Hi, do you have availability this week?"), motive: L("Pide un turno", "Wants to book"), status: "borrador",
        draft: L("¡Hola, Juan! Sí: tengo lugar mañana a las 11. ¿Te lo reservo?", "Hi Liam! Yes, I have tomorrow at 11. Shall I book it for you?"), urgent: true, demo: true, created_at: at(0, 9) },
      { id: "m2", sender: names[2], channel: "Instagram", body: L("¿Cuánto sale?", "How much is it?"), motive: L("Consulta de valor", "Asks about price"), status: "nuevo", urgent: false, demo: true, created_at: at(0, 8) }];
    return { patients: patients, appointments: appts, messages: msgs, activity: [{ actor: "HYDRA", detail: L("Preparó un borrador para tu aprobación", "Prepared a draft for your approval"), at: at(0, 9) }],
      sales: { bookings: 4, without_value: 0, totals: { USD: { booked: 180, collected: 70 } }, rows: [] }, prefs: {}, conversations: [], feedback: {}, connections: [], instagram_user: "", sheet: null,
      channels_ready: { gmail: true, google_calendar: true, google_sheets: true, excel: true, whatsapp: true, instagram: false }, meta_signup: null,
      config: { professional: name || "", practice_name: "", procedures: svc.map(function (s, i) { return { name: s, price: "USD " + (30 + i * 15) }; }) }, profile: profile };
  }

  var profile = function (p) {
    return Object.assign({ industry: "otro", health: false, kind: L("negocio", "business"), person: L("cliente", "client"), industries: [], voice: "" },
      { people: "Clientes", services: "Servicios", side: [], inbox: "Mensajes" }, p || {});
  };

  /** Adapta la demostración a lo que la persona cuenta (motor Chameleon real, sin guardar nada). */
  async function adapt(text) {
    var r = await fetch(BASE + "/demo" + NEAR, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ state: talk, text: text, lang: en ? "en" : "es" }) });
    if (!r.ok) throw new Error(L("Probemos otra vez.", "Let's try again."));
    var j = await r.json();
    if (!j.done) { talk = j.state; return j.say; }
    var name = talk.name || ""; talk = {}; adapted = true;
    db = seed(profile(j.profile), name);
    return j.say;
  }

  function chat(body) {
    return (async function () {
      var text = String(body.text || "").trim();
      var reply;
      if (!adapted) reply = await adapt(text);
      else reply = L("En la demostración puedo abrir la agenda, agregar o editar un cliente ficticio, agendar un turno y exportar los datos; todo simulado. Para conversar libremente, tocá el micrófono.",
        "In the demo I can open your calendar, add or edit a fictitious client, book an appointment and export the data; all simulated. To chat freely, tap the microphone.");
      var history = (body.history || []).concat([{ role: "user", content: text }, { role: "assistant", content: reply }]);
      return { conversation_id: null, messages: history };
    })();
  }

  /** Órdenes escritas que la demostración entiende; ejecutan las mismas acciones que la voz. */
  function intent(text) {
    var t = String(text).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (/\b(guardar mi trabajo|guarda(r)? (la )?(conversacion|sesion|configuracion)|continuar despues|save my work)\b/.test(t)) return { name: "guardar_trabajo", args: {} };
    var what = /agenda|turno|calendar|appointment/.test(t) ? "agenda" : /mensaje|message/.test(t) ? "mensajes" : "fichas";
    if (/\b(exporta|exportar|descarga|descargar|export|download)/.test(t)) return { name: "exportar_datos", args: { que: what } };
    var m = String(text).match(/(?:agreg[aá]r?|cre[aá]r?|actualiz[aá]r?|add|create|update)\s+(?:(?:a|al|un|una|el|la|the)\s+)?(?:cliente|clienta|paciente|ficha(?:\s+de)?|client)\s+([^,.:]{2,60})(?:[,.:]\s*(.+))?/i);
    if (m) return { name: "guardar_cliente", args: { nombre: m[1].trim(), nota: (m[2] || "").trim() } };
    m = String(text).match(/(?:agend[aá]r?|reserv[aá]r?|book)\s+(?:(?:un turno|an appointment)\s+)?(?:(?:a|para|for)\s+)?([^,.:]{2,60})/i);
    if (m) return { name: "agendar_demo", args: { nombre: m[1].trim() } };
    if (/\b(precios?|planes|plan|suscri\w+|cuanto (sale|cuesta|vale)|cobr\w+|pag(o|os|ar)|gratis|soporte|price|pricing|subscri\w+|how much|support|free)\b/.test(t)) return { name: "consultar_planes", args: {} };
    return null;
  }

  /** Conversación real con créditos. Devuelve {off:true} mientras no esté habilitada. */
  async function free(text, history, plan) {
    var vid = "";
    try { vid = localStorage.getItem("aira_vid") || crypto.randomUUID(); localStorage.setItem("aira_vid", vid); } catch (e) {}
    if (/[\w.+-]+@[\w-]+\.\w{2,}|(?:\+?\d[\s().-]?){9,}/.test(text)) return { realData: true }; // no sale del navegador
    var r = await fetch(BASE + "/demo/chat" + NEAR, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text, history: history, plan: plan, visitor: vid, lang: en ? "en" : "es" }) });
    var j = await r.json().catch(function () { return {}; });
    if (r.status === 429) return j.error === "free_credits_used" ? { exhausted: true } : { busy: true };
    if (!r.ok) return { off: true };
    return j;
  }
  async function catalog() {
    var r = await fetch(BASE + "/plans" + NEAR); return r.json();
  }

  function track(event, plan) {
    fetch(BASE + "/demo/event" + NEAR, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ event: event, plan: plan }), keepalive: true }).catch(function () {});
  }

  async function post(path, body) {
    var r = await fetch(BASE + path + NEAR, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    var j = await r.json().catch(function () { return {}; }); j.ok_ = r.ok; return j;
  }

  return {
    post: post,
    track: track,
    free: free,
    catalog: catalog,
    intent: intent,
    set lang(v) { en = v === "en"; },
    reset: function () { db = seed(profile(), ""); talk = {}; adapted = false; },
    adapt: adapt,
    add: function (kind, data) {
      if (kind === "cliente") {
        var name = String(data.nombre || "").slice(0, 60), old = db.patients.find(function (p) { return p.name.toLowerCase() === name.toLowerCase(); });
        if (old) { if (data.nota) old.notes = String(data.nota).slice(0, 300); return L("actualicé", "updated"); }
        db.patients.unshift({ id: "d" + (seq++), name: name, contact: "", interest: "", stage: "consulta", next_step: "", notes: String(data.nota || L("Ficha de demostración", "Demo record")).slice(0, 300), updated_at: new Date().toISOString() });
        return L("creé", "created");
      }
      if (kind === "turno") {
        var when = new Date(data.cuando || at(1, 12)); if (isNaN(when)) when = new Date(at(1, 12));
        db.appointments.push({ id: "a" + (seq++), patient: String(data.nombre || L("Cliente nuevo", "New client")).slice(0, 60), starts_at: when.toISOString(), kind: L("Turno de demostración", "Demo appointment"), status: "reservado", confirmed: false, amount: null });
      } else {
        db.messages.unshift({ id: "m" + (seq++), sender: String(data.nombre || L("Cliente", "Client")).slice(0, 60), channel: "WhatsApp", body: L("(mensaje nuevo)", "(new message)"), motive: "Correo nuevo", status: "borrador",
          draft: String(data.texto || "").slice(0, 600), urgent: false, demo: true, created_at: new Date().toISOString() });
      }
    },
    api: async function (path, method, body, history) {
      if (path === "/app/state") return structuredClone(db);
      if (path === "/app/chat") return chat(Object.assign({ history: history }, body));
      if (path === "/app/export") {
        var q = function (v) { return '"' + String(v == null ? "" : v).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""') + '"'; };
        var rows = body.que === "agenda" ? [["Inicio", "Nombre", "Servicio", "Estado"]].concat(db.appointments.map(function (a) { return [a.starts_at, a.patient, a.kind, a.status]; }))
          : body.que === "mensajes" ? [["De", "Canal", "Mensaje", "Borrador"]].concat(db.messages.map(function (m) { return [m.sender, m.channel, m.body, m.draft]; }))
          : [["Nombre", "Interés", "Etapa", "Notas"]].concat(db.patients.map(function (p) { return [p.name, p.interest, p.stage, p.notes]; }));
        return { name: "demo-ficticio-" + body.que + ".csv", rows: rows.length - 1, csv: "\ufeff" + rows.map(function (r) { return r.map(q).join(";"); }).join("\r\n") };
      }
      if (path === "/app/prefs") { db.prefs = body; return { prefs: db.prefs }; }
      if (path === "/config") { db.config = Object.assign(db.config, body); return {}; }
      var m = body && db.messages.find(function (x) { return x.id === body.id; });
      if (path === "/app/thread" && m) { m.human = body.human; return {}; }
      if (path === "/app/draft" && m) { m.draft = L("¡Hola! Gracias por escribir. ¿Qué día te queda mejor?", "Hi! Thanks for writing. Which day suits you best?"); m.status = "borrador"; return {}; }
      if (path === "/app/save" && m) { m.draft = body.text; return {}; }
      if (path === "/app/approve" && m) { m.status = "aprobado"; return { approved: true, sent: false }; }
      if (path === "/app/followup") return { draft: L("¡Hola! ¿Cómo seguís? Quería saber si querés coordinar.", "Hi! How are you? Would you like to schedule?") };
      if (path === "/app/patient/delete") { db.patients = db.patients.filter(function (p) { return p.id !== body.id; }); return {}; }
      if (path === "/connect/google" || path.indexOf("/connect/") === 0) return { url: "../?plan=basic" };
      if (path === "/app/import") return { added: 0, updated: 0, skipped: 0 };
      return {};
    },
  };
})();
