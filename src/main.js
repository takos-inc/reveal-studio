import Reveal from "reveal.js";
import "reveal.js/reset.css";
import "reveal.js/reveal.css";
import "highlight.js/styles/atom-one-dark.css";
import hljs from "highlight.js";
import { Marked } from "marked";
import "./themes.css";
import "./styles.css";
import { SAMPLE_DECKS } from "./samples.js";

const STORAGE_KEY = "reveal-studio-state-v1";

const markedParser = new Marked({
  gfm: true,
  breaks: false,
});

function loadState() {
  const defaults = {
    markdown: SAMPLE_DECKS.architecture.markdown,
    theme: "black",
    transition: "slide",
    presenting: false,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...JSON.parse(raw), presenting: false };
  } catch {
    return defaults;
  }
}

const state = loadState();
let deck = null;
let lastIndices = { h: 0, v: 0 };

function saveState() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        markdown: state.markdown,
        theme: state.theme,
        transition: state.transition,
      }),
    );
  } catch {}
}

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("visible");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("visible"), 2200);
}

/**
 * Parse Markdown into horizontal (---) and vertical (--) slide stacks,
 * extracting `Note:` speaker notes cleanly.
 */
function parseMarkdownSlides(md) {
  const horizontalRaw = md.split(/\r?\n---\r?\n/g);
  return horizontalRaw.map((hBlock) => {
    const verticalRaw = hBlock.split(/\r?\n--\r?\n/g);
    return verticalRaw.map((slideMd) => {
      const noteMatch = slideMd.match(/\r?\nNote:\s*([\s\S]*)$/i);
      const bodyMd = noteMatch ? slideMd.slice(0, noteMatch.index) : slideMd;
      const notes = noteMatch ? noteMatch[1].trim() : "";
      const html = markedParser.parse(bodyMd.trim());
      return { html, notes };
    });
  });
}

function buildSlidesDom(stacks) {
  const frag = document.createDocumentFragment();
  for (const stack of stacks) {
    if (stack.length === 1) {
      const sec = document.createElement("section");
      sec.innerHTML = stack[0].html;
      if (stack[0].notes) {
        const aside = document.createElement("aside");
        aside.className = "notes";
        aside.textContent = stack[0].notes;
        sec.appendChild(aside);
      }
      frag.appendChild(sec);
    } else {
      const outer = document.createElement("section");
      for (const slide of stack) {
        const inner = document.createElement("section");
        inner.innerHTML = slide.html;
        if (slide.notes) {
          const aside = document.createElement("aside");
          aside.className = "notes";
          aside.textContent = slide.notes;
          inner.appendChild(aside);
        }
        outer.appendChild(inner);
      }
      frag.appendChild(outer);
    }
  }
  return frag;
}

function updateSlideMeta() {
  const counterEl = document.getElementById("slide-counter");
  const notesEl = document.getElementById("notes-text");
  if (!deck) return;
  const idx = deck.getIndices();
  lastIndices = { h: idx.h || 0, v: idx.v || 0 };
  const total = deck.getTotalSlides();
  const current = deck.getSlidePastCount() + 1;
  if (counterEl) {
    counterEl.textContent = `Slide ${current} / ${total} (${idx.h + 1}${idx.v ? "." + (idx.v + 1) : ""})`;
  }
  if (notesEl) {
    const note = deck.getSlideNotes?.() || "";
    notesEl.textContent = note.trim() || "No speaker notes on this slide (add a 'Note:' line in Markdown).";
  }
}

async function rebuildDeck(preservePosition = true) {
  const stage = document.getElementById("reveal-stage");
  if (!stage) return;
  stage.setAttribute("data-deck-theme", state.theme);

  if (deck) {
    if (preservePosition) {
      const idx = deck.getIndices();
      lastIndices = { h: idx.h || 0, v: idx.v || 0 };
    }
    try {
      deck.destroy();
    } catch {}
    deck = null;
  }

  stage.innerHTML = `<div class="reveal"><div class="slides"></div></div>`;
  const revealRoot = stage.querySelector(".reveal");
  const slidesRoot = stage.querySelector(".slides");

  const stacks = parseMarkdownSlides(state.markdown);
  slidesRoot.appendChild(buildSlidesDom(stacks));

  // Highlight code blocks offline with highlight.js
  slidesRoot.querySelectorAll("pre code").forEach((codeEl) => {
    hljs.highlightElement(codeEl);
  });

  deck = new Reveal(revealRoot, {
    embedded: !state.presenting,
    hash: false,
    history: false,
    controls: true,
    progress: true,
    slideNumber: "c/t",
    center: true,
    transition: state.transition,
    keyboard: true,
    overview: true,
    width: 1080,
    height: 680,
    margin: 0.08,
  });

  await deck.initialize();
  if (preservePosition) {
    deck.slide(lastIndices.h, lastIndices.v, 0);
  }
  deck.on("slidechanged", updateSlideMeta);
  updateSlideMeta();
}

function setPresenting(active) {
  state.presenting = active;
  const shell = document.getElementById("studio-shell");
  if (!shell) return;
  shell.classList.toggle("presenting", active);
  if (active && document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else if (!active && document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
  rebuildDeck(true).then(() => {
    if (deck) deck.layout();
  });
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportStandaloneHtml() {
  const stacks = parseMarkdownSlides(state.markdown);
  const flatSlides = [];
  for (const stack of stacks) {
    for (const s of stack) flatSlides.push(s);
  }
  const themeColors = {
    black: { bg: "#111318", fg: "#f4f4f5", accent: "#fbbf24", code: "#1e222a" },
    white: { bg: "#ffffff", fg: "#1e293b", accent: "#0284c7", code: "#f1f5f9" },
    night: { bg: "#0b1120", fg: "#e2e8f0", accent: "#38bdf8", code: "#172033" },
    dracula: { bg: "#282a36", fg: "#f8f8f2", accent: "#bd93f9", code: "#1e1f29" },
    solarized: { bg: "#fdf6e3", fg: "#586e75", accent: "#268bd2", code: "#eee8d5" },
    serif: { bg: "#f7f4ee", fg: "#2c2a27", accent: "#9a3412", code: "#eae4d8" },
  }[state.theme] || { bg: "#111318", fg: "#f4f4f5", accent: "#fbbf24", code: "#1e222a" };

  const slidesMarkup = flatSlides
    .map(
      (s, i) =>
        `<section class="slide${i === 0 ? " active" : ""}">${s.html}</section>`,
    )
    .join("\n");

  const doc = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Slide Deck Export — Reveal Studio</title>
<style>
  *{box-sizing:border-box}
  html,body{margin:0;height:100%;background:${themeColors.bg};color:${themeColors.fg};font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;overflow:hidden}
  .deck{height:100%;display:flex;align-items:center;justify-content:center;padding:5vh 7vw}
  .slide{display:none;max-width:960px;width:100%;font-size:clamp(18px,2.3vw,30px);line-height:1.5;text-align:center}
  .slide.active{display:block}
  h1,h2,h3{line-height:1.2;margin:.4em 0}
  ul,ol{text-align:left;display:inline-block}
  pre{text-align:left;background:${themeColors.code};padding:18px;border-radius:10px;overflow:auto;font-size:.65em}
  code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
  blockquote{border-left:4px solid ${themeColors.accent};background:${themeColors.code};padding:12px 18px;text-align:left;border-radius:0 8px 8px 0}
  table{margin:1em auto;border-collapse:collapse;font-size:.8em}
  th,td{padding:8px 14px;border-bottom:1px solid rgba(148,163,184,.35);text-align:left}
  .hud{position:fixed;bottom:16px;right:20px;display:flex;gap:8px;align-items:center;font-size:13px;opacity:.85}
  .hud button{background:${themeColors.code};color:${themeColors.fg};border:1px solid ${themeColors.accent};border-radius:6px;padding:5px 10px;cursor:pointer}
</style>
</head>
<body>
<main class="deck">${slidesMarkup}</main>
<nav class="hud"><button id="prev">←</button><span id="num">1 / ${flatSlides.length}</span><button id="next">→</button></nav>
<script>
const slides=[...document.querySelectorAll('.slide')];let i=0;
function show(n){i=Math.max(0,Math.min(slides.length-1,n));slides.forEach((s,idx)=>s.classList.toggle('active',idx===i));document.getElementById('num').textContent=(i+1)+' / '+slides.length;}
document.getElementById('prev').onclick=()=>show(i-1);
document.getElementById('next').onclick=()=>show(i+1);
window.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key===' '||e.key==='PageDown')show(i+1);if(e.key==='ArrowLeft'||e.key==='PageUp')show(i-1);});
</script>
</body>
</html>`;
  downloadFile("slides-export.html", doc, "text/html;charset=utf-8");
  showToast("Exported offline slides-export.html");
}

function mount() {
  const root = document.getElementById("app");
  root.innerHTML = `
    <div id="studio-shell" class="studio-shell">
      <header class="topbar">
        <div class="brand">
          <img src="./icon.svg" alt="Reveal Studio" />
          <div>
            <div class="brand-title">Reveal Studio</div>
            <div class="brand-sub">Markdown Slide Deck Studio powered by Reveal.js</div>
          </div>
        </div>
        <div class="toolbar">
          <select id="sel-sample" class="ctrl" aria-label="Sample deck">
            <option value="">Load sample deck…</option>
            <option value="architecture">Edge Architecture Deck</option>
            <option value="pitch">Product Launch Pitch</option>
            <option value="workshop">Engineering Workshop</option>
          </select>
          <select id="sel-theme" class="ctrl" aria-label="Slide theme">
            <option value="black">Theme: Black</option>
            <option value="night">Theme: Night</option>
            <option value="dracula">Theme: Dracula</option>
            <option value="white">Theme: White</option>
            <option value="solarized">Theme: Solarized</option>
            <option value="serif">Theme: Serif</option>
          </select>
          <select id="sel-transition" class="ctrl" aria-label="Transition">
            <option value="slide">Transition: Slide</option>
            <option value="fade">Transition: Fade</option>
            <option value="convex">Transition: Convex</option>
            <option value="concave">Transition: Concave</option>
            <option value="zoom">Transition: Zoom</option>
            <option value="none">Transition: None</option>
          </select>
          <button id="btn-export-md" class="btn" type="button">Download .md</button>
          <button id="btn-export-html" class="btn" type="button">Export HTML</button>
          <button id="btn-present" class="btn primary" type="button">▶ Present</button>
        </div>
      </header>

      <main class="workspace">
        <section class="editor-pane">
          <div class="pane-head">
            <span>Markdown Slides (<code>---</code> horizontal · <code>--</code> vertical · <code>Note:</code> notes)</span>
            <label class="btn" style="padding:3px 8px;font-size:11.5px;">Open .md<input id="file-md" type="file" accept=".md,.markdown,.txt" hidden /></label>
          </div>
          <textarea id="md-editor" class="md-editor" spellcheck="false"></textarea>
        </section>

        <section class="preview-pane">
          <div class="pane-head">
            <span id="slide-counter">Slide 1 / 1</span>
            <span>Click preview to use arrow keys · <code>O</code> overview</span>
          </div>
          <div id="reveal-stage" class="reveal-stage" data-deck-theme="${state.theme}"></div>
          <div class="notes-bar">
            <strong>Speaker Notes:</strong>
            <span id="notes-text"></span>
          </div>
        </section>
      </main>

      <button id="btn-exit-present" class="exit-present-btn" type="button">✕ Exit Presenter</button>
      <div id="toast" class="toast" role="status" aria-live="polite"></div>
    </div>
  `;

  const editor = document.getElementById("md-editor");
  const selTheme = document.getElementById("sel-theme");
  const selTransition = document.getElementById("sel-transition");
  editor.value = state.markdown;
  selTheme.value = state.theme;
  selTransition.value = state.transition;

  let debounceTimer;
  editor.addEventListener("input", (e) => {
    state.markdown = e.target.value;
    saveState();
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => rebuildDeck(true), 220);
  });

  selTheme.addEventListener("change", (e) => {
    state.theme = e.target.value;
    saveState();
    rebuildDeck(true);
  });

  selTransition.addEventListener("change", (e) => {
    state.transition = e.target.value;
    saveState();
    rebuildDeck(true);
  });

  document.getElementById("sel-sample").addEventListener("change", (e) => {
    const key = e.target.value;
    if (!key || !SAMPLE_DECKS[key]) return;
    state.markdown = SAMPLE_DECKS[key].markdown;
    editor.value = state.markdown;
    lastIndices = { h: 0, v: 0 };
    saveState();
    rebuildDeck(false);
    e.target.value = "";
  });

  document.getElementById("file-md").addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    state.markdown = await f.text();
    editor.value = state.markdown;
    lastIndices = { h: 0, v: 0 };
    saveState();
    rebuildDeck(false);
  });

  document.getElementById("btn-export-md").addEventListener("click", () => {
    downloadFile("slides.md", state.markdown, "text/markdown;charset=utf-8");
    showToast("Downloaded slides.md");
  });

  document.getElementById("btn-export-html").addEventListener("click", exportStandaloneHtml);
  document.getElementById("btn-present").addEventListener("click", () => setPresenting(true));
  document.getElementById("btn-exit-present").addEventListener("click", () => setPresenting(false));

  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && state.presenting) {
      setPresenting(false);
    }
  });

  rebuildDeck(false);
}

mount();
