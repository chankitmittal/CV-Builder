# CV Builder (Offline)

An offline, browser-independent **one-page CV and Cover Letter creator** built with plain HTML, CSS, and JavaScript. Open `index.html` directly in Chrome (or any modern browser) via `file://` — no server, build step, or internet connection required.

## Features
- **24 Built-in Copyright-Free Templates (18 CV + 6 Cover Letter)**:
  - **13 ATS Single-Column CV Layouts**: Classic ATS, Academic Classic, Left-Rail Timeline, Crisp Header Band, Framed Minimalist, Modern Split Header, Executive Minimal, Tech Compact, Creative Accent, Swiss Grid, Nordic Clean, Monogram Slate, Compact Matrix.
  - **5 Two-Column CV Layouts**: Modern Left Sidebar, Modern Right Sidebar, Midnight Sidebar, Dual-Band Split, Editorial Sidebar.
  - **6 Matching Cover Letter Layouts**: Classic Formal, Split Masthead Letter, Executive Banner Letter, Sidebar Contact Letter, Framed Editorial Letter, Crisp Band Letter.
- **Custom Template Studio (From Screenshot / Image or Scratch)**:
  - Upload, drag-and-drop, or paste (`Ctrl+V`) a resume or cover letter screenshot.
  - Offline HTML5 `<canvas>` analyzer automatically extracts dominant accent colors and detects layout structure (single-column, left/right sidebar, header banner/band), plus an interactive pixel eyedropper.
  - Compare **Side-by-Side** or trace with a translucent **Overlay Tracer** opacity slider, customize layout/header/section/skills blueprints and optional custom CSS, and save reusable templates.
- **Scalable Multi-Document Architecture**:
  - Extensible document registry (`js/documents.js`) supporting **Resume / CV** and **Cover Letter** documents with one-click contact syncing from any CV profile.
- **Rich Customization**:
  - Accent color presets + custom color picker, 6 offline system font pairings, text size scale (`85%–115%`), heading case, page margins (`Narrow`, `Balanced`, `Wide`), line height, section spacing, bullet styles, contact separators, photo shape & size, clickable links in PDF, and one-click style reset.
- **One-Page Enforcement & Vector PDF Export**:
  - Live percentage meter, visual overflow boundary line, optional **Auto-fit 1 page** scaling, A4 / US Letter paper sizes, and crisp native browser Print-to-PDF (`Save as PDF`).
- **Offline Storage & Backups**:
  - Auto-saves all documents and custom templates to `localStorage`, with JSON Export/Import backups.

## Quick Start
1. Double-click `index.html` (or open it in Chrome via `File -> Open File...`).
2. Use **Documents** to manage CVs and Cover Letters, and **Template** to switch layouts or open the **Custom Template Studio**.
3. Update your details, click **Save as PDF**, choose **Save as PDF** as destination, uncheck **Headers and footers**, and enable **Background graphics** if using colored banners or sidebars.

## Optional: Create a Single Portable HTML File
Run the PowerShell bundler to inline all CSS and JS into `dist/index.html`:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\bundle.ps1
```
