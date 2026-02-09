
const API_KEY = "0ff6ec12-158f-4cf3-ba6c-464127788787";

// Collegiate Dictionary endpoint
function buildUrl(word) {
  const clean = encodeURIComponent(word.trim());
  return `https://www.dictionaryapi.com/api/v3/references/collegiate/json/${clean}?key=${API_KEY}`;
}

const wordInput = document.getElementById("wordInput");
const searchBtn = document.getElementById("searchBtn");
const statusEl = document.getElementById("status");

const resultCard = document.getElementById("result");
const resultWord = document.getElementById("resultWord");
const resultType = document.getElementById("resultType");
const defsOl = document.getElementById("defs");

const sugCard = document.getElementById("suggestions");
const sugList = document.getElementById("sugList");

function setStatus(msg) {
  statusEl.textContent = msg;
}

function hideAll() {
  resultCard.classList.add("hidden");
  sugCard.classList.add("hidden");
  defsOl.innerHTML = "";
  sugList.innerHTML = "";
}

function showSuggestions(word, suggestions) {
  setStatus(`No exact match for "${word}". Suggestions:`);

  sugCard.classList.remove("hidden");

  suggestions.slice(0, 10).forEach((s) => {
    const li = document.createElement("li");
    li.textContent = s;
    li.className = "clickable";

    li.addEventListener("click", () => {
      wordInput.value = s;
      search();
    });

    sugList.appendChild(li);
  });
}

function showResult(word, entry) {
  const headword = entry?.hwi?.hw ? entry.hwi.hw.replace(/\*/g, "·") : word;
  const pos = entry?.fl || "";

  const defs = Array.isArray(entry?.shortdef) ? entry.shortdef : [];

  resultCard.classList.remove("hidden");
  resultWord.textContent = headword;
  resultType.textContent = pos ? `Part of speech: ${pos}` : "";


  defs.slice(0, 3).forEach((d) => {
    const li = document.createElement("li");
    li.textContent = d;
    defsOl.appendChild(li);
  });

  setStatus("Done (definition loaded)");
}

async function search() {
  const word = wordInput.value.trim();
  hideAll();

  if (!word) {
    setStatus("Type a word first 👀");
    return;
  }

  if (!API_KEY || API_KEY === "PASTE_YOUR_KEY_HERE") {
    setStatus("Paste your API key into script.js first.");
    return;
  }

  setStatus("Searching...");

  try {
    const res = await fetch(buildUrl(word));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();

    // If it's suggestions, MW returns an array of strings
    if (Array.isArray(data) && typeof data[0] === "string") {
      showSuggestions(word, data);
      return;
    }

    // Otherwise it's an array of entry objects
    const entry = data?.[0];

    if (!entry || !Array.isArray(entry?.shortdef) || entry.shortdef.length === 0) {
      setStatus(`No definition found for "${word}".`);
      return;
    }

    showResult(word, entry);

  } catch (err) {
    console.error(err);
    setStatus("Fetch failed. If you're using a file:// URL, use Live Server in VS Code.");
  }
}

searchBtn.addEventListener("click", search);

wordInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") search();
});