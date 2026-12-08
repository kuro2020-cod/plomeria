/* =========================================================
   DATOS DEL PLOMERO — editá solo este bloque.

   whatsapp: código de país + número, sin + y sin espacios.
   Argentina, celular: 549 + código de área (sin 0) + número (sin el 15).
   Ejemplo: 11 5555-1234  →  5491155551234

   telefono: cómo se muestra en la página. Vacío = no se muestra.
   marca: nombre grande del encabezado. kicker: la línea chica de arriba.
   ========================================================= */
const CONFIG = {
  marca: "Rodolfo Gómez",
  kicker: "Sanitarias y gas",
  matricula: "1106 · 2.ª categoría",
  whatsapp: "5492612323034",
  telefono: "",
  zona: "Mendoza y alrededores",
  horario: "Lunes a lunes, las 24 h",
  ciudad: "Mendoza",
  instagram: "https://www.instagram.com/instalaciones.sanitarias.rg/",
  instagramHandle: "@instalaciones.sanitarias.rg",
};

const DEFAULT_TEXT = "Hola, vi la página y quiero pedir un presupuesto de plomería o gas.";
const URGENT_TEXT = "Hola, tengo una urgencia: hay agua que no puedo frenar.";

function digitsOnly(value) {
  return String(value || "").replace(/\D/g, "");
}

function waLink(text) {
  return `https://wa.me/${digitsOnly(CONFIG.whatsapp)}?text=${encodeURIComponent(text)}`;
}

function buildMessage(data) {
  const lines = [
    "Hola, quiero pedir un presupuesto.",
    "",
    `Nombre: ${data.nombre}`,
    `Trabajo: ${data.servicio}`,
    `Zona: ${data.zona}`,
    `Cuándo: ${data.cuando}`,
  ];

  if (data.detalle) lines.push(`Detalle: ${data.detalle}`);
  lines.push("", "Si sirve, después mando fotos por este chat.");
  return lines.join("\n");
}

function applyConfig() {
  document.querySelectorAll("[data-fill]").forEach((node) => {
    const key = node.getAttribute("data-fill");
    const value = CONFIG[key];
    if (typeof value === "string" && value.trim()) node.textContent = value;
  });

  document.querySelectorAll("[data-wa]").forEach((link) => {
    const digits = digitsOnly(CONFIG.whatsapp);
    if (digits.length < 8) {
      link.href = "#presupuesto";
      return;
    }
    const kind = link.getAttribute("data-wa");
    const custom = link.getAttribute("data-wa-text");
    let text = DEFAULT_TEXT;
    if (kind === "urgente") text = URGENT_TEXT;
    if (custom) text = custom;
    link.href = waLink(text);
  });

  document.querySelectorAll("[data-ig]").forEach((link) => {
    if (CONFIG.instagram.trim()) {
      link.href = CONFIG.instagram;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
  });

  if (CONFIG.telefono.trim()) {
    document.querySelectorAll("[data-phone-line]").forEach((node) => {
      node.hidden = false;
    });
  }

  if (CONFIG.marca.trim() && CONFIG.marca !== "Plomería") {
    document.title = `${CONFIG.marca} — Plomería · Presupuesto por WhatsApp`;
  }
}

function setupMenu() {
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector(".nav-links");
  if (!toggle || !menu) return;

  const close = () => {
    menu.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = "Menú";
    document.body.classList.remove("menu-open");
  };

  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Cerrar" : "Menú";
    document.body.classList.toggle("menu-open", open);
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", close);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });
}

function setupServices() {
  const form = document.querySelector("#pedido");
  if (!form) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll("[data-service]").forEach((button) => {
    button.addEventListener("click", () => {
      form.servicio.value = button.getAttribute("data-service");
      form.servicio.classList.remove("is-invalid");
      document.querySelector("#presupuesto").scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
      });
      window.setTimeout(() => form.nombre.focus(), reduce ? 0 : 350);
    });
  });
}

function setupForm() {
  const form = document.querySelector("#pedido");
  const error = document.querySelector("#form-error");
  if (!form || !error) return;

  const mark = (field, invalid) => {
    if (!field) return;
    field.classList.toggle("is-invalid", invalid);
    field.setAttribute("aria-invalid", invalid ? "true" : "false");
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = {
      nombre: form.nombre.value.trim(),
      servicio: form.servicio.value,
      zona: form.zona.value.trim(),
      detalle: form.detalle.value.trim().slice(0, 400),
      cuando: (form.querySelector('input[name="cuando"]:checked') || {}).value || "",
    };

    const missingName = data.nombre.length < 2;
    const missingService = !data.servicio;
    const missingZone = data.zona.length < 2;
    const missingWhen = !data.cuando;

    mark(form.nombre, missingName);
    mark(form.servicio, missingService);
    mark(form.zona, missingZone);

    if (missingName || missingService || missingZone || missingWhen || digitsOnly(CONFIG.whatsapp).length < 8) {
      error.hidden = false;
      error.textContent = digitsOnly(CONFIG.whatsapp).length < 8
        ? "Falta configurar el número de WhatsApp en la página."
        : "Completá nombre, trabajo, zona y para cuándo lo necesitás.";
      const firstInvalid = form.querySelector(".is-invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    error.hidden = true;
    window.location.assign(waLink(buildMessage(data)));
  });
}

function setupHeader() {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

applyConfig();
setupMenu();
setupServices();
setupForm();
setupHeader();

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reduceMotion && "IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14 }
  );
  document.querySelectorAll(".reveal").forEach((node) => observer.observe(node));
}
