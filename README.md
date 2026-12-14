# Reveal Studio (Takosumi Edge Static Edition)

A self-contained Markdown slide deck studio powered by [hakimel/reveal.js](https://github.com/hakimel/reveal.js), [markedjs/marked](https://github.com/markedjs/marked), and [highlightjs/highlight.js](https://github.com/highlightjs/highlight.js). Write presentations in Markdown, inspect live Reveal.js slides with speaker notes, present fullscreen, or export a standalone offline HTML deck.

## Features

- Split-pane live Markdown editor supporting horizontal (`---`), vertical (`--`) sub-slides, and `Note:` speaker notes
- Embedded Reveal.js v6 presentation engine with keyboard shortcuts, overview mode, and transitions
- Six offline themes (`Black`, `Night`, `Dracula`, `White`, `Solarized`, `Serif`) with zero external font CDN calls
- Syntax-highlighted code blocks via Highlight.js
- Fullscreen presenter mode, `.md` download, and self-contained offline `.html` deck export

## Build & Deployment

This repository packages a zero-script static-only `StaticAssetBundle/1.0.0` OpenTofu module at `deploy/takoform-edge-v1/` for Takosumi / Takoserver Edge.

```bash
npm install
npm run build
```

## Upstream Attribution & Licenses

- **Upstream presentation engine**: [hakimel/reveal.js](https://github.com/hakimel/reveal.js) (`v6.0.2`) — Copyright (C) 2011-2026 Hakim El Hattab and reveal.js contributors — Verified SPDX: `MIT`
- **Markdown parser**: [markedjs/marked](https://github.com/markedjs/marked) (`v18.4.1`) — Verified SPDX: `MIT`
- **Syntax highlighter**: [highlightjs/highlight.js](https://github.com/highlightjs/highlight.js) (`v11.12.0`) — Verified SPDX: `BSD-3-Clause`
- See [LICENSE](LICENSE) for full upstream license texts.
