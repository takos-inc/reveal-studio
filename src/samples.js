export const SAMPLE_DECKS = {
  architecture: {
    label: "Edge Architecture Deck",
    markdown: `# Reveal Studio

### Markdown Slide Decks powered by Reveal.js

Write slides in Markdown, preview live, present fullscreen, or export a single offline HTML file.

Note: Welcome the audience and mention keyboard navigation (Arrow keys, Space, F for fullscreen, O for overview).

---

## Slide Structure

Use \`---\` for **horizontal slides** and \`--\` for **vertical sub-slides**.

- Fast live preview with zero external dependencies
- Syntax-highlighted code blocks powered by Highlight.js
- Built-in offline themes & transitions
- One-click standalone HTML export

Note: Demonstrate switching themes and transitions from the top toolbar.

--

### Vertical Sub-Slides

Vertical stacks let you keep deep technical details optional during a talk.

| Shortcut | Action |
| --- | --- |
| \`→\` / \`←\` | Next / Previous horizontal slide |
| \`↓\` / \`↑\` | Dive into / out of vertical stack |
| \`O\` / \`Esc\` | Slide overview grid |
| \`F\` | Fullscreen presenter |

---

## Syntax-Highlighted Code

\`\`\`typescript
export interface StaticBundle {
  readonly files: ReadonlyArray<{
    path: string;
    sha256: string;
    mediaType: string;
  }>;
}

export function verifyLimits(bundle: StaticBundle): boolean {
  return bundle.files.length > 0 && bundle.files.length <= 512;
}
\`\`\`

Note: Highlight how code blocks render crisply offline without loading external CDN stylesheets.

---

## Blockquotes & Tables

> "Simplicity is prerequisite for reliability."
> — Edsger W. Dijkstra

- **Zero runtime servers** — pure static assets
- **Immutable hashes** — every file content-addressed
- **Offline ready** — works cleanly on airplanes & restricted networks

---

## Ready to Present!

Edit this Markdown on the left, switch themes above, or click **Present** for fullscreen presentation mode.
`,
  },
  pitch: {
    label: "Product Launch Pitch",
    markdown: `# Launching Edge v2

### Instant Static Apps, Everywhere

A 5-minute product briefing.

Note: Open with the core pain point: shipping developer tools shouldn't require maintaining backend servers.

---

## The Problem

- Teams spend hours configuring servers for pure client-side tools
- External CDN scripts break offline and introduce supply-chain drift
- Mutable deploys make rollbacks and audits painful

---

## Our Solution

1. **Bundle once** — self-contained static assets
2. **Pin immutably** — SHA-256 verified manifest
3. **Launch anywhere** — zero-script Edge hosting

---

## Key Metrics

| Metric | Target | Current |
| --- | --- | --- |
| Cold Start | < 50 ms | **0 ms** (static) |
| External CDN Calls | 0 | **0** |
| Single-Click Rollback | Yes | **Yes** |

---

## Next Steps

- Ship Wave 2 catalog apps
- Gather team feedback
- Iterate weekly
`,
  },
  workshop: {
    label: "Engineering Workshop",
    markdown: `# Modern Web Security

### Hands-On Workshop

---

## Agenda

1. Content Security & Zero-CDN Hygiene
2. Subresource Integrity & SHA-256 Pinning
3. Offline-First Static Packaging

---

## Check Your Bundle

\`\`\`bash
# Inspect file count & byte budget
find dist -type f | wc -l
du -sh dist
\`\`\`

--

### Verify Zero External Requests

Run Headless Chrome with network logging and fail CI if any request leaves \`127.0.0.1\`.

---

## Wrap-Up & Q&A

Thank you! Export this deck as standalone HTML to share with attendees.
`,
  },
};
