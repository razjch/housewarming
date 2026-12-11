// ===== EDIT THESE DETAILS =====
const CONFIG = {
  hosts: "Raj, Sowndariya & our little star Ryan",
  start: "2027-01-22T08:00:00+05:30",   // India time (IST)
  durationHours: 7,
  poojaTime: "8:00 AM",
  lunchTime: "12:00 PM – 3:00 PM",
  venue: "Flat 607, Block A (Floor 6), Phase 2, SMR Vinay Boulder Woods, Hyderabad",
  mapUrl: "https://maps.app.goo.gl/VqHqjVScdE9tdKaT9",
  phones: ["919470402853", "917006862414"],   // country code + number; first one gets WhatsApp RSVPs
};
// ==============================

const $ = (id) => document.getElementById(id);
const start = new Date(CONFIG.start);
const end = new Date(start.getTime() + CONFIG.durationHours * 36e5);

const IST = { timeZone: "Asia/Kolkata" };
const timeStr = start.toLocaleTimeString("en-IN", { ...IST, hour: "numeric", minute: "2-digit" }).toUpperCase();
$("hosts").textContent = CONFIG.hosts;
$("dDate").textContent = start.toLocaleDateString("en-IN", { ...IST, weekday: "long", day: "numeric", month: "long", year: "numeric" });
$("coverDate").textContent = start.toLocaleDateString("en-IN", { ...IST, day: "numeric", month: "long", year: "numeric" }) + " · " + timeStr;
$("poojaTime").textContent = CONFIG.poojaTime;
$("lunchTime").textContent = CONFIG.lunchTime;
$("dTime").textContent = timeStr + " IST";
$("dVenue").textContent = CONFIG.venue;
$("mapBtn").href = CONFIG.mapUrl;

const wa = (msg) => `https://wa.me/${CONFIG.phones[0]}?text=${encodeURIComponent(msg)}`;
$("phones").innerHTML = "Call: " + CONFIG.phones
  .map((p) => `<a href="tel:+${p}">+${p.slice(0, 2)} ${p.slice(2)}</a>`).join(" · ");
$("yesBtn").href = wa("Hi! 🎉 I'll be there for your Griha Pravesh on 22 Jan. Congratulations on the new home! 🏡");
$("noBtn").href = wa("Hi! 🙏 Sorry, I can't make it to your Griha Pravesh. Congratulations on the new home and best wishes! 🏡");

function tick() {
  const ms = start - Date.now();
  if (Date.now() > end) { $("countdown").textContent = "Thank you for celebrating with us 🙏"; return; }
  if (ms <= 0) { $("countdown").textContent = "Today's the day! 🎉"; return; }
  const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
  $("countdown").innerHTML = [[d, "days"], [h, "hrs"], [m, "min"], [s, "sec"]]
    .map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join("");
}
tick();
setInterval(tick, 1000);

const esc = (s) => s.replace(/[\\;,]/g, "\\$&");
const stamp = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
$("calBtn").addEventListener("click", () => {
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Housewarming//EN", "BEGIN:VEVENT",
    `UID:${stamp(start)}@housewarming`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
    "SUMMARY:Griha Pravesh – Raj & Sowndariya", `LOCATION:${esc(CONFIG.venue)}`,
    `DESCRIPTION:${esc(`Housewarming hosted by ${CONFIG.hosts}. Pooja ${CONFIG.poojaTime}, lunch ${CONFIG.lunchTime}.`)}`,
    "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  a.download = "housewarming.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

$("shareBtn").addEventListener("click", async () => {
  const data = { title: "Housewarming invitation", text: `${CONFIG.hosts} invite you to their housewarming!`, url: location.href };
  try {
    if (navigator.share) await navigator.share(data);
    else { await navigator.clipboard.writeText(location.href); $("shareBtn").textContent = "Link copied ✓"; }
  } catch (e) {
    if (e.name !== "AbortError") $("shareBtn").textContent = "Copy this page's link from the address bar";
  }
});

function layoutCover() {
  const c = $("cover");
  if (!c) return;
  const top = c.querySelector(".cover-top").getBoundingClientRect().bottom;
  const bottom = c.querySelector(".cover-bottom").getBoundingClientRect().top;
  const gap = bottom - top;
  c.style.setProperty("--mid", `${top + gap / 2}px`);
  c.style.setProperty("--box", `${Math.max(0, Math.min(gap - 32, innerWidth * 0.4, 352))}px`);
}
layoutCover();
addEventListener("resize", layoutCover);
document.fonts?.ready.then(layoutCover);

$("openBtn").addEventListener("click", () => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cover = $("cover"), card = $("card");
  cover.classList.add("opening");
  card.inert = false;
  card.classList.add("entered");
  card.tabIndex = -1;
  card.focus({ preventScroll: true });
  if (reduce) cover.remove();
  else {
    setTimeout(confetti, 700);
    setTimeout(() => cover.remove(), 1500);
  }
});

function confetti() {
  const c = $("confetti"), x = c.getContext("2d");
  c.width = innerWidth; c.height = innerHeight;
  const colors = ["#b8893b", "#e8c882", "#f3dfae", "#8f6a28", "#d4a373"];
  const ps = Array.from({ length: 120 }, () => ({
    x: Math.random() * c.width, y: -Math.random() * c.height * .5,
    r: 3 + Math.random() * 4, vy: 2 + Math.random() * 3, vx: -1 + Math.random() * 2,
    col: colors[Math.floor(Math.random() * colors.length)],
  }));
  let frames = 0;
  (function draw() {
    x.clearRect(0, 0, c.width, c.height);
    ps.forEach((p) => { p.x += p.vx; p.y += p.vy; x.fillStyle = p.col; x.fillRect(p.x, p.y, p.r, p.r * 1.6); });
    if (++frames < 260) requestAnimationFrame(draw); else x.clearRect(0, 0, c.width, c.height);
  })();
}
