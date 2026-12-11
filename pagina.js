"use strict";
const $ = (selector) => document.querySelector(selector);
const offers = window.POSICIONAI || {};
const gallery = $(".gallery");
const rail = $(".rail");
const present = $("#present");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let giftShown = false;
let checkoutStarted = false;
let backExit = false;
let previousPageAvailable = false;

function showDialog(dialog) {
  const active = $("dialog[open]");
  if (active && active !== dialog) active.close();
  if (!dialog.open) dialog.showModal();
}

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});
document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
});

const covers = [
  ["dark-1.webp", "Retrato editorial", "Retrato editorial com blazer e óculos escuros"],
  ["dark-2.webp", "Marca pessoal", "Retrato em terno bordô com luz de janela"],
  ["hero-1.webp", "Ao ar livre", "Retrato de Lalá Santos ao lado de um cavalo"]
];
let coverIndex = 0;
$("#cover-next").addEventListener("click", () => {
  coverIndex = (coverIndex + 1) % covers.length;
  const [file, name, description] = covers[coverIndex];
  $("#cover-photo").src = "assets/" + file;
  $("#cover-photo").alt = description;
  $("#cover-name").textContent = name;
  $("#cover-count").textContent = "0" + (coverIndex + 1) + " / 03";
});

document.querySelectorAll(".compare input").forEach((slider) => {
  slider.addEventListener("input", () => {
    slider.parentElement.style.setProperty("--split", slider.value + "%");
    slider.setAttribute("aria-valuetext", slider.value + "% da foto de referência");
  });
});
$("#gallery-more").addEventListener("click", (event) => {
  const button = event.currentTarget;
  const expand = button.getAttribute("aria-expanded") === "false";
  gallery.querySelectorAll(".photo:nth-child(n+7)").forEach((photo) => { photo.hidden = !expand; });
  button.setAttribute("aria-expanded", String(expand));
  button.textContent = expand ? "Mostrar menos fotos" : "Ver as 30 fotos do acervo";
  if (!expand) $("#acervo").scrollIntoView({behavior:"instant"});
});
document.querySelectorAll("[data-image]").forEach((button) => {
  button.addEventListener("click", () => {
    $("#large-photo").src = button.dataset.image;
    $("#large-photo").alt = button.querySelector("img").alt;
    showDialog($("#lightbox"));
  });
});
const messageCards = [...rail.children];
function nearestMessage() {
  return messageCards.reduce((best, card, index) => {
    const distance = Math.abs(card.getBoundingClientRect().left - rail.getBoundingClientRect().left);
    return distance < best.distance ? { index, distance } : best;
  }, { index:0, distance:Infinity }).index;
}

function fitCurrentMessage() {
  const card = messageCards[nearestMessage()];
  rail.style.setProperty("--proof-height", Math.ceil(card.getBoundingClientRect().height + 3) + "px");
}
rail.addEventListener("scroll", fitCurrentMessage, {passive:true});
window.addEventListener("resize", fitCurrentMessage);
fitCurrentMessage();

function scrollMessages(direction) {
  const cards = messageCards;
  const atEnd = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
  const atStart = rail.scrollLeft < 4;
  let target = Math.max(0, Math.min(cards.length - 1, nearestMessage() + direction));
  if (direction > 0 && atEnd) target = 0;
  if (direction < 0 && atStart) target = cards.length - 1;
  rail.scrollBy({left:cards[target].getBoundingClientRect().left - rail.getBoundingClientRect().left - parseFloat(getComputedStyle(rail).paddingLeft),
    behavior:reducedMotion.matches ? "instant" : "smooth"});
}
$("#rail-prev").addEventListener("click", () => scrollMessages(-1));
$("#rail-next").addEventListener("click", () => scrollMessages(1));

$("#basic-plan").addEventListener("click", () => showDialog($("#upgrade")));
document.querySelectorAll("[data-checkout]").forEach((link) => {
  const raw = offers[link.dataset.checkout];
  let valid = false;
  if (raw) {
    try {
      const url = new URL(raw);
      if (url.protocol === "https:") { link.href = url.href; valid = true; }
    } catch { /* O link continuará indisponível até receber uma URL completa. */ }
  }
  link.addEventListener("click", (event) => {
    if (!valid) { event.preventDefault(); showDialog($("#checkout-info")); return; }
    checkoutStarted = true;
  });
});

function sessionGiftShown() {
  try { return sessionStorage.getItem("posicionai-presente") === "1"; }
  catch { return false; }
}
function showGift(fromBack = false, preview = false) {
  if ($("dialog[open]") || checkoutStarted || (!preview && (giftShown || sessionGiftShown()))) return false;
  giftShown = true;
  backExit = fromBack;
  try { sessionStorage.setItem("posicionai-presente","1"); } catch { /* Navegação privada. */ }
  showDialog(present);
  return true;
}
function celebrateGift() {
  if (reducedMotion.matches) return;
  const layer = document.createElement("div");
  layer.className = "confetti-layer";
  layer.setAttribute("aria-hidden", "true");
  present.append(layer);
  const colors = ["#ffc08c", "#ffe3aa", "#fff8ed", "#fa7998", "#8bd6c2"];
  const width = layer.clientWidth;
  const height = layer.clientHeight;
  const count = width < 720 ? 72 : 112;
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("i");
    const side = i % 2 === 0 ? 1 : -1;
    piece.style.left = (side === 1 ? "4%" : "96%");
    piece.style.top = "65%";
    piece.style.backgroundColor = colors[i % colors.length];
    layer.append(piece);
    const distance = side * width * (.13 + Math.random() * .78);
    const rise = height * (.40 + Math.random() * .42);
    const fall = height * (.34 + Math.random() * .3);
    const spin = side * (180 + Math.random() * 470);
    const frames = Array.from({length:13}, (_, step) => {
      const t = step / 12;
      const x = distance * t;
      const y = -4 * rise * t * (1 - t) + fall * t * t;
      return {transform:`translate(${x}px,${y}px) rotate(${spin*t}deg) rotateY(${spin*t*1.7}deg)`,opacity:Math.min(1,(1-t)*6)};
    });
    piece.animate(frames, {duration:1350 + Math.random()*550, delay:Math.random()*120, fill:"both"});
  }
  window.setTimeout(() => layer.remove(), 2100);
}

let taps = 0;
$(".gift-touch").addEventListener("click", () => {
  taps += 1;
  if (taps < 3) {
    $("#tap-hint").textContent = taps === 1 ? "Faltam dois toques." : "Mais um toque para abrir.";
    $(".gift-shape").style.transform = taps === 1 ? "rotate(-6deg)" : "rotate(6deg)";
    return;
  }
  $("#gift-wrapped").hidden = true;
  $("#gift-open").hidden = false;
  $("#gift-title").textContent = "Seu Premium por R$ 19,90.";
  $("#gift-open a").focus();
  celebrateGift();
});
$("#gift-decline").addEventListener("click", () => {
  const leave = backExit && previousPageAvailable;
  present.close();
  if (leave) history.back();
});
present.addEventListener("close", () => { backExit = false; });

const arrivedAt = Date.now();
document.addEventListener("mouseout", (event) => {
  if (!event.relatedTarget && event.clientY <= 0 && Date.now() - arrivedAt > 1800 &&
      window.matchMedia("(hover: hover)").matches) showGift();
});
let lastY = window.scrollY;
let upwardTravel = 0;
window.addEventListener("scroll", () => {
  const y = window.scrollY;
  const delta = lastY - y;
  upwardTravel = delta > 0 ? upwardTravel + delta : 0;
  lastY = y;
  if (window.matchMedia("(pointer: coarse)").matches && Date.now() - arrivedAt > 9000 &&
      y < window.innerHeight && upwardTravel > 210) showGift();
}, {passive:true});

// Uma única entrada por visita permite oferecer o presente no primeiro Voltar.
// O próximo Voltar prossegue normalmente, inclusive com o presente aberto.
function armBackOffer() {
  if (location.hash || history.state?.posicionaiVisit || giftShown || sessionGiftShown()) return;
  previousPageAvailable = history.length > 1;
  try {
    history.replaceState({...history.state, posicionaiVisit:"base"}, "");
    history.pushState({posicionaiVisit:"oferta"}, "");
  } catch { /* A intenção pelo cursor e pelo toque continua disponível. */ }
}
window.addEventListener("pointerdown", armBackOffer, {once:true, passive:true});
window.addEventListener("keydown", armBackOffer, {once:true});
window.addEventListener("popstate", (event) => {
  if (event.state?.posicionaiVisit !== "base") return;
  if (!showGift(true) && previousPageAvailable && !$("dialog[open]")) history.back();
});
window.addEventListener("pageshow", () => { checkoutStarted = false; });
const preview = new URLSearchParams(location.search);
if (preview.get("popup") === "1") showDialog($("#upgrade"));
else if (preview.get("presente") === "1") showGift(false, true);
