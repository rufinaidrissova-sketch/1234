document.documentElement.classList.add("js");

// ===== Данные меню (редактируйте здесь) =====
const MENU = [
  { name: "Эспрессо", price: 150, cat: "coffee", desc: "Двойная порция, эфиопия + бразилия." },
  { name: "Капучино", price: 230, cat: "coffee", desc: "Классика с бархатной молочной пеной." },
  { name: "Флэт уайт", price: 260, cat: "coffee", desc: "Двойной эспрессо и тонкий слой молока.", badge: "хит" },
  { name: "Фильтр-кофе", price: 210, cat: "coffee", desc: "Сорт недели, заварка в V60." },
  { name: "Раф с лавандой", price: 320, cat: "signature", desc: "Сливки, лавандовый сироп, ваниль.", badge: "хит" },
  { name: "Апельсиновый бамбл", price: 340, cat: "signature", desc: "Эспрессо, свежевыжатый апельсин, тоник." },
  { name: "Пряный латте", price: 310, cat: "signature", desc: "Корица, кардамон, мёд и молоко." },
  { name: "Круассан", price: 180, cat: "food", desc: "Сливочное масло 82%, печём каждое утро." },
  { name: "Синнабон", price: 220, cat: "food", desc: "С корицей и сливочным кремом." },
  { name: "Чизкейк Нью-Йорк", price: 290, cat: "food", desc: "Нежный, с ягодным соусом." },
  { name: "Сэндвич с индейкой", price: 360, cat: "food", desc: "Чиабатта, индейка, песто, томаты." },
];

// Часы работы: [день недели 0=Вс] -> [открытие, закрытие]
const HOURS = { 0: [9, 23], 1: [8, 22], 2: [8, 22], 3: [8, 22], 4: [8, 22], 5: [8, 22], 6: [9, 23] };

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ===== Тема =====
const themeBtn = $("#themeToggle");
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  themeBtn.textContent = t === "dark" ? "☀️" : "🌙";
  localStorage.setItem("theme", t);
}
setTheme(localStorage.getItem("theme") ||
  (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
themeBtn.addEventListener("click", () =>
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));

// ===== Мобильное меню =====
const nav = $("#nav");
$("#burger").addEventListener("click", () => nav.classList.toggle("is-open"));
$$("#nav a").forEach(a => a.addEventListener("click", () => nav.classList.remove("is-open")));

// ===== Подсветка активного пункта меню =====
const sections = $$("main section[id]");
const navObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      $$("#nav a").forEach(a => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });
sections.forEach(s => navObserver.observe(s));

// ===== Появление при прокрутке =====
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("is-visible"); revealObserver.unobserve(e.target); }
  });
}, { threshold: 0.15 });
$$(".reveal").forEach(el => revealObserver.observe(el));

// ===== Счётчики =====
function animateCount(el) {
  const target = parseFloat(el.dataset.count);
  const decimals = +(el.dataset.decimals || 0);
  const start = performance.now(), dur = 1500;
  (function tick(now) {
    const p = Math.min((now - start) / dur, 1);
    const val = target * (1 - Math.pow(1 - p, 3));
    el.textContent = val.toLocaleString("ru-RU", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    if (p < 1) requestAnimationFrame(tick);
  })(start);
}
const countObserver = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { animateCount(e.target); countObserver.unobserve(e.target); } });
});
$$("[data-count]").forEach(el => countObserver.observe(el));

// ===== Toast =====
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("is-visible"), 2200);
}

// ===== Меню + корзина =====
const cart = JSON.parse(localStorage.getItem("cart") || "{}");
function renderMenu(filter = "all") {
  $("#menuList").innerHTML = MENU
    .map((d, i) => ({ ...d, i }))
    .filter(d => filter === "all" || d.cat === filter)
    .map((d, n) => `
      <article class="dish" style="animation-delay:${n * 50}ms">
        <div class="dish__top">
          <span class="dish__name">${d.name}${d.badge ? `<span class="dish__badge">${d.badge}</span>` : ""}</span>
          <span class="dish__price">${d.price} ₽</span>
        </div>
        <p class="dish__desc">${d.desc}</p>
        <button class="btn btn--ghost btn--small dish__add" data-id="${d.i}">+ В заказ</button>
      </article>`).join("");
}
function renderCart() {
  const ids = Object.keys(cart);
  const count = ids.reduce((s, id) => s + cart[id], 0);
  const sum = ids.reduce((s, id) => s + MENU[id].price * cart[id], 0);
  $("#cart").hidden = count === 0;
  $("#cartCount").textContent = count;
  $("#cartSum").textContent = sum.toLocaleString("ru-RU");
  localStorage.setItem("cart", JSON.stringify(cart));
}
$$(".tab").forEach(tab => tab.addEventListener("click", () => {
  $$(".tab").forEach(t => t.classList.remove("is-active"));
  tab.classList.add("is-active");
  renderMenu(tab.dataset.filter);
}));
$("#menuList").addEventListener("click", e => {
  const btn = e.target.closest(".dish__add");
  if (!btn) return;
  const id = btn.dataset.id;
  cart[id] = (cart[id] || 0) + 1;
  renderCart();
  toast(`«${MENU[id].name}» добавлен в заказ`);
});
$("#cartClear").addEventListener("click", () => {
  Object.keys(cart).forEach(k => delete cart[k]);
  renderCart();
});
$("#cartOrder").addEventListener("click", () => {
  toast("Заказ принят! Подойдите к стойке через 10 минут ☕");
  Object.keys(cart).forEach(k => delete cart[k]);
  renderCart();
});
renderMenu();
renderCart();

// ===== Слайдер отзывов =====
const track = $("#sliderTrack");
const slides = track.children.length;
let current = 0, autoplay;
$("#dots").innerHTML = Array.from({ length: slides }, (_, i) =>
  `<button class="dot" data-i="${i}" aria-label="Отзыв ${i + 1}"></button>`).join("");
function goTo(i) {
  current = (i + slides) % slides;
  track.style.transform = `translateX(-${current * 100}%)`;
  $$(".dot").forEach((d, n) => d.classList.toggle("is-active", n === current));
}
function restart() { clearInterval(autoplay); autoplay = setInterval(() => goTo(current + 1), 6000); }
$("#prev").addEventListener("click", () => { goTo(current - 1); restart(); });
$("#next").addEventListener("click", () => { goTo(current + 1); restart(); });
$("#dots").addEventListener("click", e => { if (e.target.dataset.i) { goTo(+e.target.dataset.i); restart(); } });
goTo(0); restart();

// ===== Открыто / закрыто =====
(function openStatus() {
  const now = new Date();
  const [o, c] = HOURS[now.getDay()];
  const h = now.getHours() + now.getMinutes() / 60;
  const el = $("#openStatus");
  if (h >= o && h < c) {
    el.textContent = `🟢 Сейчас открыто — до ${c}:00`;
  } else {
    const next = h < o ? o : HOURS[(now.getDay() + 1) % 7][0];
    el.textContent = `🔴 Сейчас закрыто — откроемся в ${next}:00`;
  }
})();

// ===== Форма бронирования =====
const form = $("#bookingForm");
const dateInput = form.elements.date;
dateInput.min = new Date().toISOString().split("T")[0];

form.elements.phone.addEventListener("input", e => {
  let d = e.target.value.replace(/\D/g, "");
  if (d.startsWith("8")) d = "7" + d.slice(1);
  if (!d.startsWith("7")) d = "7" + d;
  d = d.slice(0, 11);
  let out = "+7";
  if (d.length > 1) out += " (" + d.slice(1, 4);
  if (d.length >= 4) out += ")";
  if (d.length > 4) out += " " + d.slice(4, 7);
  if (d.length > 7) out += "-" + d.slice(7, 9);
  if (d.length > 9) out += "-" + d.slice(9, 11);
  e.target.value = out;
});

form.addEventListener("submit", e => {
  e.preventDefault();
  const msg = $("#formMsg");
  let ok = true;
  [...form.elements].forEach(el => {
    if (!el.name) return;
    let valid = el.checkValidity();
    if (el.name === "phone") valid = el.value.replace(/\D/g, "").length === 11;
    el.classList.toggle("is-invalid", !valid);
    if (!valid) ok = false;
  });
  if (!ok) {
    msg.className = "form__msg err";
    msg.textContent = "Проверьте выделенные поля.";
    return;
  }
  const data = Object.fromEntries(new FormData(form));
  const date = new Date(data.date).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
  msg.className = "form__msg ok";
  msg.textContent = `Спасибо, ${data.name}! Стол на ${data.guests} чел. забронирован на ${date}, ${data.time}.`;
  form.reset();
});

$("#year").textContent = new Date().getFullYear();
