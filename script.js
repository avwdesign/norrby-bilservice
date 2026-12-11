// =========================================================
// NORRBY BILSERVICE – FUNKTIONER
// 1. Mobilmeny & sidhuvud    5. Bokning: dagar och tider
// 2. Aktiv menylänk          6. Bokning: steg och kontroll
// 3. Tjänster och priser     7. Bekräftelse + kalenderfil
// 4. Regnummer i hero        8. Öppet nu, öppettider, årtal
// =========================================================

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
// Språk: index.html är engelska, sv/index.html svenska. Alla texter som skriptet skriver ut finns här på båda språken.
const SV = document.documentElement.lang === "sv";
const LOC = SV ? "sv-SE" : "en-GB";
const T = SV ? {
  names: { service: "Service", bromsar: "Bromsar", hjul: "Hjulskifte", ac: "AC-service", fel: "Felsökning", besiktning: "Inför besiktning" },
  cur: " kr", perDay: "/dag", no: "Nej", at: " kl ",
  regErr: "Skriv registreringsnumret som ABC 123 eller ABC 12A.",
  nameErr: "Fyll i ditt namn.",
  telErr: "Skriv ett mobilnummer, så kan vi sms:a bekräftelsen.",
  emailErr: "Kontrollera e-postadressen, till exempel namn@mail.se.",
  consentErr: "Kryssa i rutan så att vi får hantera din bokning.",
  svcErr: "Välj vad bilen behöver.",
  timeErr: "Välj en ledig tid.", dayTimeErr: "Välj dag och tid.",
  full: "Fullbokad", sameDay: "Klar samma dag", free: "Ledig", pickDay: "Välj en dag först.",
  doneTitle: (n) => `Tack, ${n}!`,
  doneText: (b, when) => `${b.svc} för ${b.reg}, ${when} kl ${b.time}. Lämna bilen på Verkstadsgatan 12.`,
  demo: "Demo: ingen bokning skickas och inget sms går ut. På den riktiga sajten skickas bokningen till verkstaden och du får en bekräftelse med sms.",
  open: (h) => `Öppet nu till ${h}:00`, closed: "Stängt just nu",
  ics: { summary: (b) => `Lämna bilen: ${b.svc} (${b.reg})`, desc: "Frågor? Ring 08-555 012 34.", alarm: "Påminnelse: verkstadstid i morgon", file: "norrby-bilservice-bokning.ics", lang: "SV" }
} : {
  names: { service: "Service", bromsar: "Brakes", hjul: "Tyre change", ac: "Air con service", fel: "Fault diagnosis", besiktning: "MOT prep" },
  cur: " SEK", perDay: "/day", no: "No", at: " at ",
  regErr: "Enter the registration number as ABC 123 or ABC 12A.",
  nameErr: "Enter your name.",
  telErr: "Enter a mobile number so we can text you the confirmation.",
  emailErr: "Check the email address, for example name@mail.com.",
  consentErr: "Tick the box so we can handle your booking.",
  svcErr: "Choose what your car needs.",
  timeErr: "Choose an available time.", dayTimeErr: "Choose a day and a time.",
  full: "Fully booked", sameDay: "Ready same day", free: "Available", pickDay: "Choose a day first.",
  doneTitle: (n) => `Thanks, ${n}!`,
  doneText: (b, when) => `${b.svc} for ${b.reg}, ${when} at ${b.time}. Drop the car off at Verkstadsgatan 12.`,
  demo: "Demo: no booking is sent and no text message goes out. On the real site your booking goes to the garage and you get a confirmation by text.",
  open: (h) => `Open now until ${h}:00`, closed: "Closed right now",
  ics: { summary: (b) => `Drop off car: ${b.svc} (${b.reg})`, desc: "Questions? Call +46 8 555 012 34.", alarm: "Reminder: garage appointment tomorrow", file: "norrby-bilservice-booking.ics", lang: "EN" }
};

/* Öppettider: måndag = 1 … söndag = 0. [öppnar, stänger] */
const HOURS = { 1: [7, 17], 2: [7, 17], 3: [7, 17], 4: [7, 17], 5: [7, 16] };

/* Tjänster: namn, grundpris (liten bil) och ungefärlig tid. Ändra priser här. */
const SERVICES = {
  service:    { base: 1695 },
  bromsar:    { base: 1990 },
  hjul:       { base: 495 },
  ac:         { base: 1095 },
  fel:        { base: 890 },
  besiktning: { base: 695 }
};
Object.keys(SERVICES).forEach((k) => { SERVICES[k].name = T.names[k]; });
const LOAN_CAR = 295; // kr per dag

const kr = (n) => n.toLocaleString(LOC) + T.cur;
// Större bil kostar mer. Avrundas till "…95 kr" som verkstäder brukar.
const priceFor = (key, size) => size === 1 ? SERVICES[key].base : Math.round(SERVICES[key].base * size / 10) * 10 - 5;

/* ---------- 1. MOBILMENY & SIDHUVUD ---------- */
const header = $("header.site"), tg = $(".tg"), menu = $("#menu");
function setMenu(open) { menu.classList.toggle("open", open); tg.setAttribute("aria-expanded", open); }
tg.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
$$("#menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); tg.focus(); } });
document.addEventListener("click", (e) => { if (menu.classList.contains("open") && !header.contains(e.target)) setMenu(false); });
window.matchMedia("(min-width: 1080px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- 2. AKTIV MENYLÄNK (Krug: "var är jag?") ---------- */
const navLinks = $$("#menu a");
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const target = entry.target.id ? "#" + entry.target.id : null;
    navLinks.forEach((link) => {
      const on = link.getAttribute("href") === target;
      link.classList.toggle("active", on);
      if (on) link.setAttribute("aria-current", "true"); else link.removeAttribute("aria-current");
    });
  });
}, { rootMargin: "-45% 0px -50% 0px" });
$$("main section").forEach((s) => sectionObserver.observe(s));

/* ---------- 3. TJÄNSTER OCH PRISER ----------
   Bilstorleken väljs på två ställen (prislistan och bokningen). De hålls i takt. */
let size = 1;
function setSize(value) {
  size = value;
  $$("[data-size-group] input").forEach((r) => { r.checked = +r.value === value; });
  $$("[data-price]").forEach((el) => { el.textContent = kr(priceFor(el.dataset.price, size)); });
  updateSummary();
}
$$("[data-size-group]").forEach((g) => g.addEventListener("change", (e) => setSize(+e.target.value)));

// "Boka"-knapparna på tjänstekorten väljer tjänsten i bokningen
$$("[data-book]").forEach((a) => a.addEventListener("click", () => {
  const radio = $(`input[name="svc"][value="${a.dataset.book}"]`);
  radio.checked = true;
  showStep(0, false);
  updateSummary();
}));

/* ---------- 4. REGNUMMER I HERO ---------- */
const REG_RE = /^[A-Z]{3}\s?\d{2}[A-Z0-9]$/;
const normReg = (v) => v.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^([A-Z]{3})(\d)/, "$1 $2");

$("#plate-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("#plate"), err = $("#plate-err");
  const reg = normReg(input.value);
  if (!REG_RE.test(reg)) {
    err.textContent = T.regErr;
    input.setAttribute("aria-invalid", "true");
    input.focus();
    return;
  }
  err.textContent = "";
  input.removeAttribute("aria-invalid");
  $("#reg").value = reg;
  showStep(0, false);
  updateSummary();
  $("#boka").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  setTimeout(() => $('input[name="svc"]').focus({ preventScroll: true }), 400);
});
$$("#plate, #reg").forEach((el) => el.addEventListener("blur", () => { if (el.value) el.value = normReg(el.value); }));

/* ---------- 5. BOKNING: DAGAR OCH TIDER ---------- */
const SLOTS = ["07:00", "07:30", "08:00", "10:00", "13:00", "14:30"];
const daysEl = $("#days"), timesEl = $("#times");

function openDays(n) { // nästa n dagar då verkstaden har öppet, från i morgon
  const out = [], d = new Date();
  d.setHours(0, 0, 0, 0);
  while (out.length < n) { d.setDate(d.getDate() + 1); if (HOURS[d.getDay()]) out.push(new Date(d)); }
  return out;
}
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
// Demo: vissa tider visas som fullbokade så att det ser verkligt ut. Ersätts av ett riktigt bokningssystem.
const isFull = (dateStr, time) => [...(dateStr + time)].reduce((a, c) => a + c.charCodeAt(0), 0) % 4 === 0;

openDays(12).forEach((d) => {
  const label = document.createElement("label");
  label.innerHTML = `<input type="radio" name="dag" value="${iso(d)}"><span><small>${d.toLocaleDateString(LOC, { weekday: "short" }).replace(".", "")}</small><b>${d.getDate()}</b><em>${d.toLocaleDateString(LOC, { month: "short" }).replace(".", "")}</em></span>`;
  label.querySelector("input").setAttribute("aria-label", d.toLocaleDateString(LOC, { weekday: "long", day: "numeric", month: "long" }));
  daysEl.appendChild(label);
});

function renderTimes(dateStr) {
  const d = new Date(dateStr + "T12:00");
  const closes = HOURS[d.getDay()][1];
  timesEl.innerHTML = "";
  SLOTS.filter((t) => parseInt(t, 10) < closes - 1).forEach((t) => {
    const full = isFull(dateStr, t);
    const label = document.createElement("label");
    if (full) label.className = "full";
    label.innerHTML = `<input type="radio" name="tid" value="${t}"${full ? " disabled" : ""}><span>${t}<small>${full ? T.full : parseInt(t, 10) < 9 ? T.sameDay : T.free}</small></span>`;
    timesEl.appendChild(label);
  });
}
daysEl.addEventListener("change", (e) => { renderTimes(e.target.value); $("#time-err").textContent = ""; updateSummary(); });

/* ---------- 6. BOKNING: STEG OCH KONTROLL ---------- */
const form = $("#bk");
const steps = $$(".bk-step", form);
let current = 0;

function showStep(i, focus = true) {
  current = i;
  $("#bk-done").hidden = true;
  steps.forEach((s, j) => s.classList.toggle("current", j === i));
  $$(".bk-progress li").forEach((li, j) => {
    li.classList.toggle("done", j < i);
    if (j === i) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
  });
  if (focus) {
    $("legend", steps[i]).focus({ preventScroll: true });
    form.scrollIntoView({ block: "start", behavior: "smooth" });
  }
}

const rules = {
  reg: (e) => REG_RE.test(normReg(e.value)) ? "" : T.regErr,
  req: (e) => e.value.trim() ? "" : T.nameErr,
  tel: (e) => e.value.replace(/\D/g, "").length >= 8 ? "" : T.telErr,
  "email-opt": (e) => !e.value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.value.trim()) ? "" : T.emailErr,
  consent: (e) => e.checked ? "" : T.consentErr
};
function check(el) {
  const msg = rules[el.dataset.v](el);
  const err = el.closest(".f")?.querySelector(".err");
  if (err) err.textContent = msg;
  el.setAttribute("aria-invalid", msg ? "true" : "false");
  return !msg;
}
form.addEventListener("focusout", (e) => { if (e.target.dataset?.v) check(e.target); });
form.addEventListener("input", (e) => {
  if (e.target.getAttribute?.("aria-invalid") === "true") check(e.target);
  if (e.target.name === "svc") $("#svc-err").textContent = "";
  if (e.target.name === "tid") $("#time-err").textContent = "";
  updateSummary();
});

function validStep(i) {
  let firstBad = null;
  $$("[data-v]", steps[i]).forEach((el) => { if (!check(el) && !firstBad) firstBad = el; });
  if (i === 0 && !form.svc.value) { $("#svc-err").textContent = T.svcErr; firstBad = firstBad || $('input[name="svc"]'); }
  if (i === 1 && !form.tid?.value) {
    $("#time-err").textContent = form.dag?.value ? T.timeErr : T.dayTimeErr;
    firstBad = firstBad || $('input[name="dag"]');
  }
  if (firstBad) firstBad.focus();
  return !firstBad;
}

$$("[data-next]", form).forEach((b) => b.addEventListener("click", () => { if (validStep(current)) showStep(current + 1); }));
$$("[data-prev]", form).forEach((b) => b.addEventListener("click", () => showStep(current - 1)));

/* Sammanfattningen till höger uppdateras hela tiden (Nielsen: synlig systemstatus) */
function updateSummary() {
  const reg = $("#reg").value ? normReg($("#reg").value) : "";
  const svc = form.svc.value;
  const day = form.dag?.value, time = form.tid?.value;
  const loan = $("#lanebil").checked;
  $("#sum-reg").textContent = reg || "–";
  $("#sum-svc").textContent = svc ? SERVICES[svc].name : "–";
  $("#sum-time").textContent = day ? new Date(day + "T12:00").toLocaleDateString(LOC, { weekday: "short", day: "numeric", month: "short" }).replace(/\./g, "") + (time ? T.at + time : "") : "–";
  $("#sum-loan").textContent = loan ? kr(LOAN_CAR) + T.perDay : T.no;
  $("#sum-price").textContent = svc ? kr(priceFor(svc, size) + (loan ? LOAN_CAR : 0)) : "–";
}

/* ---------- 7. BEKRÄFTELSE + KALENDERFIL (Eyal: påminnelse gör nästa steg lätt) ---------- */
let lastBooking = null;
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validStep(2)) return;
  const isBot = $("#hp").value !== ""; // honeypot ifyllt = spamrobot
  lastBooking = {
    name: form.namn.value.trim().split(" ")[0],
    reg: normReg(form.reg.value),
    svc: SERVICES[form.svc.value].name,
    day: form.dag.value,
    time: form.tid.value
  };
  steps.forEach((s) => s.classList.remove("current"));
  $$(".bk-progress li").forEach((li) => { li.classList.add("done"); li.removeAttribute("aria-current"); });
  const when = new Date(lastBooking.day + "T12:00").toLocaleDateString(LOC, { weekday: "long", day: "numeric", month: "long" });
  // Ärligt kvitto: demon skickar inget, så vi lovar inget sms (honeypot ifyllt = låtsas lyckas, gör inget)
  $("#done-title").textContent = T.doneTitle(lastBooking.name);
  $("#done-text").textContent = T.doneText(lastBooking, when);
  $("#demo-note").textContent = isBot ? "" : T.demo;
  const done = $("#bk-done");
  done.hidden = false;
  done.focus();
});

$("#ics").addEventListener("click", () => {
  if (!lastBooking) return;
  const [h, m] = lastBooking.time.split(":");
  const start = lastBooking.day.replace(/-/g, "") + `T${h}${m}00`;
  const end = lastBooking.day.replace(/-/g, "") + `T${String(+h + 1).padStart(2, "0")}${m}00`;
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", `PRODID:-//Norrby Bilservice//Booking//${T.ics.lang}`,
    "BEGIN:VEVENT",
    `UID:${Date.now()}@norrbybil.example`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART:${start}`, `DTEND:${end}`,
    `SUMMARY:${T.ics.summary(lastBooking)}`,
    "LOCATION:Norrby Bilservice, Verkstadsgatan 12, 123 45 Norrby",
    `DESCRIPTION:${T.ics.desc}`,
    "BEGIN:VALARM", "TRIGGER:-PT12H", "ACTION:DISPLAY", `DESCRIPTION:${T.ics.alarm}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = T.ics.file;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

$("#bk-again").addEventListener("click", () => {
  form.reset();
  timesEl.innerHTML = `<p class="muted">${T.pickDay}</p>`;
  $$("[aria-invalid]", form).forEach((el) => el.removeAttribute("aria-invalid"));
  setSize(1);
  showStep(0);
});

/* ---------- 8. ÖPPET NU, ÖPPETTIDER, ÅRTAL ---------- */
(function openStatus() {
  const now = new Date(), day = now.getDay(), h = HOURS[day], t = now.getHours() + now.getMinutes() / 60;
  const open = !!h && t >= h[0] && t < h[1];
  $$("[data-open]").forEach((el) => {
    el.classList.toggle("on", open);
    el.textContent = open ? T.open(h[1]) : T.closed;
  });
  $$(".hours tr").forEach((tr) => tr.classList.toggle("today", tr.dataset.days.split(" ").includes(String(day))));
})();
$$(".y").forEach((e) => (e.textContent = new Date().getFullYear()));

showStep(0, false);
updateSummary();
