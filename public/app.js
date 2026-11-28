"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

/* ───────── Número de WhatsApp: se toma del enlace del pie de página ───────── */
const WA_NUMBER = (($('a[href*="wa.me/"]')?.href || "").match(/wa\.me\/(\d+)/) || [])[1] || "51960968249";
const waLink = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

/* ───────── Menú móvil y cabecera ───────── */
const menuToggle = $("#menuToggle");
const mainNav = $("#mainNav");
function setMenu(open) {
  mainNav.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.textContent = open ? "×" : "☰";
  menuToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
}
menuToggle.addEventListener("click", () => setMenu(!mainNav.classList.contains("open")));
$$("a", mainNav).forEach((a) => a.addEventListener("click", () => setMenu(false)));

const header = $(".site-header");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ───────── Aparición suave al hacer scroll ───────── */
const revealTargets = $$(
  ".section-heading, .center-heading, .service-card, .extra-service, .care-inner, .caregiver-card, .price-card, .booking-intro, .booking-form, .review-card, .faq-section > div, .final-cta > div, .trust-strip > div, .promo-card, .gallery-item"
);
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }),
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  revealTargets.forEach((el, i) => {
    el.classList.add("reveal");
    el.style.setProperty("--d", `${(i % 4) * 70}ms`);
    io.observe(el);
  });
}

/* ───────── Si una foto remota no carga, se muestra una ilustración ───────── */
const useFallback = (img) => {
  if (img.dataset.failed) return;
  img.dataset.failed = "1";
  img.src = /gat[oa]/i.test(img.alt) ? "/assets/fallback-cat.svg" : "/assets/fallback-dog.svg";
};
$$("img").forEach((img) => {
  img.addEventListener("error", () => useFallback(img));
  // Si la imagen ya falló antes de que este script cargara, el evento se perdió.
  if (img.complete && img.naturalWidth === 0 && img.currentSrc) useFallback(img);
});

/* ───────── Formulario de reservas (Netlify Forms) ───────── */
const dateInput = $("#bookingDate");
const now = new Date();
dateInput.min = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

$$("[data-service], [data-promo]").forEach((link) =>
  link.addEventListener("click", () => {
    if (link.dataset.service) $("#serviceSelect").value = link.dataset.service;
    if (link.dataset.promo) $("#promoSelect").value = link.dataset.promo;
    renderSummary();
  })
);

const bookingForm = $("#bookingForm");
const formStatus = $("#formStatus");
const setStatus = (kind, text) => {
  formStatus.className = `form-status ${kind}`.trim();
  formStatus.textContent = text;
};

const fmtDate = (iso) => (iso ? iso.split("-").reverse().join("/") : "");
const bookingData = () => Object.fromEntries(new FormData(bookingForm).entries());

function bookingMessage(d) {
  const lines = ["Hola, quiero reservar en Amiguito Peludito 🐾", `• Nombre: ${d.name}`, `• Mascota: ${d.petName} (${d.petType})`, `• Servicio: ${d.service}`];
  if (d.promo) lines.push(`• Promoción: ${d.promo}`);
  lines.push(`• Fecha: ${fmtDate(d.date)}`, `• Horario: ${d.time}`);
  if (d.notes?.trim()) lines.push(`• Notas: ${d.notes.trim()}`);
  return lines.join("\n");
}

const summary = $("#bookingSummary");
function renderSummary() {
  const d = bookingData();
  const rows = [["Mascota", [d.petName, d.petType && `(${d.petType})`].filter(Boolean).join(" ")], ["Servicio", d.service], ["Promoción", d.promo], ["Fecha", fmtDate(d.date)], ["Horario", d.time]].filter(([, v]) => v);
  const list = $("#summaryList");
  list.replaceChildren(...rows.map(([k, v]) => { const li = document.createElement("li"); const b = document.createElement("b"); b.textContent = `${k}: `; li.append(b, v); return li; }));
  summary.hidden = rows.length < 2;
}
bookingForm.addEventListener("input", () => { renderSummary(); $("#waConfirm").hidden = true; });
bookingForm.addEventListener("change", renderSummary);

const errorText = (el) => {
  if (el.validity.valueMissing) return el.tagName === "SELECT" ? "Elige una opción." : "Este campo es obligatorio.";
  if (el.name === "phone") return "Escribe un número válido, por ejemplo 960 968 249.";
  if (el.validity.tooShort) return "Escribe tu nombre completo.";
  if (el.validity.rangeUnderflow) return "Elige hoy o una fecha futura.";
  return "Revisa este campo.";
};
function clearError(el) {
  el.removeAttribute("aria-invalid");
  el.parentElement.querySelector(".field-error")?.remove();
}
function validateForm() {
  let first = null;
  [...bookingForm.elements].forEach((el) => {
    if (!el.name || el.type === "hidden" || el.name === "bot-field" || el.type === "submit" || el.type === "button") return;
    clearError(el);
    if (el.validity.valid) return;
    el.setAttribute("aria-invalid", "true");
    const msg = document.createElement("small");
    msg.className = "field-error";
    msg.textContent = errorText(el);
    el.after(msg);
    first ??= el;
  });
  first?.focus();
  return !first;
}
bookingForm.addEventListener("input", (e) => { if (e.target.name) clearError(e.target); });

function showWaConfirm(message) {
  const box = $("#waConfirm");
  const a = document.createElement("a");
  a.className = "btn btn-wa";
  a.href = waLink(message);
  a.target = "_blank";
  a.rel = "noopener";
  a.textContent = "💬 Confirmar por WhatsApp para agilizar tu reserva";
  box.replaceChildren(a);
  box.hidden = false;
}

$("#waBooking").addEventListener("click", () => {
  if (!validateForm()) { setStatus("error", "Completa los campos marcados para continuar por WhatsApp."); return; }
  setStatus("success", "Abriendo WhatsApp con los datos de tu reserva…");
  window.open(waLink(bookingMessage(bookingData())), "_blank", "noopener");
});

bookingForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validateForm()) {
    setStatus("error", "Revisa los campos marcados y vuelve a intentarlo.");
    return;
  }
  const submit = $('button[type="submit"]', bookingForm);
  const original = submit.innerHTML;
  submit.disabled = true;
  submit.textContent = "Enviando solicitud...";
  setStatus("", "Enviando…");

  try {
    // Netlify Forms recibe un POST urlencoded a "/" que incluya "form-name".
    const body = new URLSearchParams(new FormData(bookingForm)).toString();
    const response = await fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!response.ok) throw new Error("No se pudo enviar la solicitud.");
    const sent = bookingMessage(bookingData());
    bookingForm.reset();
    renderSummary();
    showWaConfirm(sent);
    setStatus("success", "¡Solicitud enviada! 🐾 Nos pondremos en contacto contigo para confirmar los detalles. Si quieres agilizarlo, escríbenos por WhatsApp.");
    formStatus.focus();
  } catch {
    setStatus("error", "No pudimos enviar tu solicitud. Inténtalo de nuevo o escríbenos por WhatsApp.");
  } finally {
    submit.disabled = false;
    submit.innerHTML = original;
  }
});

/* ───────── Chatbot con IA (POST /api/chat → Netlify Function → OpenAI) ───────── */
const chatPanel = $("#chatPanel");
const chatLauncher = $("#chatLauncher");
const chatInput = $("#chatInput");
const chatSend = $("#chatForm button");
const messages = $("#chatMessages");
const history = []; // { role: "user" | "assistant", content }
let waiting = false;

function toggleChat(open) {
  chatPanel.hidden = !open;
  chatLauncher.setAttribute("aria-expanded", String(open));
  chatLauncher.classList.toggle("is-open", open);
  if (open) chatInput.focus();
}
chatLauncher.addEventListener("click", () => toggleChat(chatPanel.hidden));
$("#chatClose").addEventListener("click", () => { toggleChat(false); chatLauncher.focus(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !chatPanel.hidden) toggleChat(false); });

const scrollDown = () => { messages.scrollTop = messages.scrollHeight; };

function addMessage(text, who) {
  const bubble = document.createElement("div");
  bubble.className = `chat-bubble ${who}`;
  bubble.textContent = text;
  messages.appendChild(bubble);
  scrollDown();
  return bubble;
}

function addActions(actions) {
  if (!actions?.length) return;
  const row = document.createElement("div");
  row.className = "chat-actions";
  if (actions.includes("reservar")) {
    const a = document.createElement("a");
    a.href = "#reservar";
    a.className = "chat-action";
    a.textContent = "📅 Ir al formulario de reserva";
    a.addEventListener("click", () => toggleChat(false));
    row.appendChild(a);
  }
  if (actions.includes("whatsapp")) {
    const a = document.createElement("a");
    a.href = waLink("Hola, necesito ayuda con Amiguito Peludito.");
    a.target = "_blank";
    a.rel = "noopener";
    a.className = "chat-action wa";
    a.textContent = "💬 Continuar por WhatsApp";
    row.appendChild(a);
  }
  messages.appendChild(row);
  scrollDown();
}

function typingBubble() {
  const bubble = document.createElement("div");
  bubble.className = "chat-bubble bot typing";
  bubble.setAttribute("aria-label", "El asistente está escribiendo");
  bubble.innerHTML = "<i></i><i></i><i></i>";
  messages.appendChild(bubble);
  scrollDown();
  return bubble;
}

async function sendChat(text) {
  const question = text.trim();
  if (!question || waiting) return;
  waiting = true;
  chatSend.disabled = true;
  $(".quick-questions", messages)?.remove();
  addMessage(question, "user");
  history.push({ role: "user", content: question });
  const typing = typingBubble();

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history.slice(-12) }),
    });
    const data = await response.json().catch(() => ({}));
    typing.remove();
    if (!response.ok) {
      history.pop(); // la pregunta no obtuvo respuesta
      addMessage(`${data.error || "No pude responder en este momento."} Puedes escribirnos por WhatsApp para recibir ayuda.`, "bot");
      addActions(data.actions?.length ? data.actions : ["whatsapp"]);
    } else {
      history.push({ role: "assistant", content: data.reply });
      addMessage(data.reply, "bot");
      addActions(data.actions);
    }
  } catch {
    typing.remove();
    history.pop();
    addMessage("No se pudo conectar con el asistente. Revisa tu conexión o escríbenos por WhatsApp.", "bot");
    addActions(["whatsapp"]);
  } finally {
    waiting = false;
    chatSend.disabled = false;
    chatInput.focus();
  }
}

$("#chatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const value = chatInput.value;
  chatInput.value = "";
  sendChat(value);
});
$$(".quick-questions button").forEach((button) =>
  button.addEventListener("click", () => sendChat(button.dataset.question))
);

/* ───────── Galería con visor ampliado ───────── */
const lb = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCap");
const galleryItems = $$(".gallery-item");
let lbIndex = 0;
function showPhoto(i) {
  lbIndex = (i + galleryItems.length) % galleryItems.length;
  const it = galleryItems[lbIndex];
  lbImg.dataset.failed = "";
  lbImg.src = it.dataset.full;
  lbImg.alt = it.dataset.alt;
  lbCap.textContent = it.dataset.alt;
  if (!lb.open) lb.showModal();
}
galleryItems.forEach((b, i) => b.addEventListener("click", () => showPhoto(i)));
lbImg.addEventListener("error", () => useFallback(lbImg));
$("#lbPrev").addEventListener("click", () => showPhoto(lbIndex - 1));
$("#lbNext").addEventListener("click", () => showPhoto(lbIndex + 1));
$("#lbClose").addEventListener("click", () => lb.close());
lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
document.addEventListener("keydown", (e) => {
  if (!lb.open) return;
  if (e.key === "ArrowLeft") showPhoto(lbIndex - 1);
  if (e.key === "ArrowRight") showPhoto(lbIndex + 1);
});
