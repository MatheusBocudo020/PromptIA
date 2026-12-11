"use strict";

const library = window.POSICIONAI_LIBRARY;
const element = (id) => document.getElementById(id);
const search = element("search");
const panel = element("result-panel");
const results = element("results");
const resultTitle = element("results-title");
const categoryButtons = [...document.querySelectorAll("[data-category]")];
const dialog = element("prompt-dialog");
const business = element("business");
const promptText = element("prompt-text");
const copyStatus = element("copy-status");
const allPrompts = library.flatMap((category) =>
  category.prompts.map((prompt) => ({ ...prompt, category: category.title }))
);

let currentCategory = null;
let currentPrompt = null;

function normalize(text) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function slug(text) {
  return normalize(text).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function makePrompt(prompt, occupation = "") {
  const context = occupation ? "Meu ramo de atuação é " + occupation + ". Use esse contexto na ambientação.\n\n" : "";
  return "Crie uma fotografia de marca realista usando a foto que anexei como referência da minha aparência. " +
    "Mantenha meu formato de rosto, tom de pele, textura do cabelo, idade aparente e traços individuais.\n\n" +
    context + prompt.scene + "\n\n" +
    "Formato final " + prompt.format + ". Mantenha textura natural de pele, mãos proporcionais e sombras coerentes. " +
    "Preserve o cenário pedido e evite marcas, logotipos ou letras inventadas. Gere uma única foto.";
}

function downloadText(filename, text) {
  const url = URL.createObjectURL(new Blob(["\uFEFF", text], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function categoryText(category) {
  return category.title + "\n" + category.summary + "\n\n" +
    category.prompts.map((prompt) => prompt.id + ". " + prompt.name + "\n" +
      prompt.use + " · " + prompt.format + "\n\n" + makePrompt(prompt)).join("\n\n──────────\n\n");
}

function openPrompt(prompt) {
  currentPrompt = prompt;
  business.value = "";
  copyStatus.textContent = "";
  element("prompt-meta").textContent = prompt.use + " · " + prompt.format;
  element("prompt-title").textContent = prompt.name;
  promptText.textContent = makePrompt(prompt);
  dialog.showModal();
}

function renderResults(moveFocus = false) {
  const words = normalize(search.value).trim().split(/\s+/).filter(Boolean);
  element("categories").hidden = words.length > 0;
  categoryButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.category === currentCategory?.key));
  });

  panel.hidden = !currentCategory && !words.length;
  if (panel.hidden) return;

  resultTitle.textContent = currentCategory ? currentCategory.title : "Resultados da busca";
  element("results-summary").textContent = currentCategory?.summary ?? "";
  element("category-download").hidden = !currentCategory;

  const available = currentCategory ? currentCategory.prompts : allPrompts;
  const matches = available.filter((prompt) => {
    const category = currentCategory?.title ?? prompt.category;
    const searchText = normalize([String(prompt.id).padStart(2, "0"), prompt.name, prompt.use,
      prompt.format, prompt.scene, category].join(" "));
    return words.every((word) => searchText.includes(word));
  });

  element("result-count").textContent = matches.length
    ? matches.length + (matches.length === 1 ? " prompt encontrado" : " prompts encontrados")
    : "Nenhum prompt encontrado. Tente outro tema ou formato.";

  results.replaceChildren();
  for (const prompt of matches) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "prompt-card";
    const title = document.createElement("strong");
    title.textContent = prompt.name;
    const metadata = document.createElement("small");
    metadata.textContent = "#" + String(prompt.id).padStart(2, "0") + " · " + prompt.use + " · " + prompt.format;
    button.append(title, metadata);
    button.addEventListener("click", () => openPrompt(prompt));
    results.append(button);
  }
  if (moveFocus) resultTitle.focus();
}

categoryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentCategory = library.find((category) => category.key === button.dataset.category);
    search.value = "";
    renderResults(true);
  });
});
element("close-results").addEventListener("click", () => {
  const previous = categoryButtons.find((button) => button.dataset.category === currentCategory?.key);
  currentCategory = null;
  search.value = "";
  renderResults();
  (previous ?? search).focus();
});
search.addEventListener("input", () => {
  currentCategory = null;
  renderResults();
});
search.closest("form").addEventListener("submit", (event) => {
  event.preventDefault();
  renderResults(true);
});

element("download-library").addEventListener("click", () => {
  downloadText("posicionai-100-prompts.txt", "PosicionAI · Biblioteca Premium\n100 prompts de fotografia de marca\n\n" +
    "Anexe uma foto de referência ao ChatGPT e cole um comando por vez.\n\n" +
    library.map(categoryText).join("\n\n══════════\n\n"));
});
element("category-download").addEventListener("click", () => {
  downloadText("posicionai-" + currentCategory.key + ".txt", categoryText(currentCategory));
});
element("close-prompt").addEventListener("click", () => dialog.close());
business.addEventListener("input", () => {
  promptText.textContent = makePrompt(currentPrompt, business.value.trim());
  copyStatus.textContent = "";
});
element("download-prompt").addEventListener("click", () => {
  downloadText("posicionai-" + slug(currentPrompt.name) + ".txt", promptText.textContent);
});
element("copy-prompt").addEventListener("click", async () => {
  const text = promptText.textContent;
  try {
    await navigator.clipboard.writeText(text);
    copyStatus.textContent = "Prompt copiado.";
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(promptText);
    selection.removeAllRanges();
    selection.addRange(range);
    if (document.execCommand("copy")) {
      selection.removeAllRanges();
      copyStatus.textContent = "Prompt copiado.";
    } else {
      copyStatus.textContent = "Texto selecionado. Use o menu do navegador para copiar.";
    }
  }
});

document.querySelectorAll("[data-drive]").forEach((link) => {
  const address = window.POSICIONAI_CONFIG?.drive?.[link.dataset.drive];
  let url;
  try { url = new URL(address); } catch { /* O endereço será preenchido antes de liberar o botão. */ }
  if (url?.protocol === "https:") {
    link.href = url.href;
  } else {
    link.setAttribute("role", "link");
    link.setAttribute("aria-disabled", "true");
    element("drive-note").hidden = false;
  }
});
