# Sirisha Gajri - Personal Portfolio

A responsive, one-page portfolio with a muted blue/lavender palette, an interactive neural network, research and project highlights, and a tiny crocheted brain illustration.

## Preview locally

Open `index.html` directly in a browser. Alternatively, run `python3 -m http.server 8000` from this folder and visit http://localhost:8000.

## Publish for free using GitHub Pages

1. Sign into **your own `sgajri` GitHub account**.
2. Create a public repository named **`sgajri.github.io`**.
3. Upload `index.html`, `styles.css`, `script.js` (and this README if you want) into the repository root.
4. Go to **Settings → Pages → Build and deployment**. Choose **Deploy from a branch**, `main`, `/ (root)`.
5. Your site will be available at `https://sgajri.github.io/` when GitHub publishes it.

## Personalize before publishing

- **Photo:** Replace the `.photo-illustration` block inside `index.html` with `<img src="assets/me.jpg" alt="Sirisha Gajri" />`, place the photo at `assets/me.jpg`, and add CSS ` .about-photo img {width:100%; aspect-ratio:4/4.6;object-fit:cover;border-radius:170px 170px 25px 25px}`.
- **Project links:** Replace each `Details coming soon` / `GitHub / PDF soon` text span with a genuine link, e.g. `<a href="https://github.com/sgajri/your-project" target="_blank" rel="noopener noreferrer">View code ↗</a>` or `<a href="assets/project-report.pdf" target="_blank">Read PDF ↗</a>` after adding the actual files.
- **Research materials:** Do not post lab code, patient data, scan visualizations, or unpublished materials unless the lab permits public sharing.
- **Descriptions:** Confirm project responsibilities/dates and adjust any details you want to phrase differently.
- **Resume:** You can add a downloadable resume later by placing an approved PDF in `assets/` and adding a link.

No build tooling or JS frameworks required. Google Fonts are the only external dependencies; system fallbacks work offline.


## Included project resources (Version 3)
- `assets/youth-vaping-cogs108.ipynb` - COGS 108 group notebook, publicly shareable per its permission section; other group authors are credited in the notebook. Notebook has external data dependencies and may not run without its original data files and helper modules.
- `assets/heart-disease-analysis.pdf` - BILD 62 project report (exploratory educational analysis).
- `assets/sirisha-gajri-resume.pdf` - computational neuroscience resume.
- CITRUS/EMG/FreeSurfer project summaries are included on-page without implying confidential code or project files are published.

Edit or remove any of these before publishing if you decide not to share them publicly. Update the resume PDF as needed.


## Updated code links (v5)

- COGS 108 team repository: https://github.com/COGS108/Group103_WI26 (team credit maintained).
- `assets/heart-disease-original-notebook.ipynb`: original course notebook, not fully reproducible without the heart dataset; a `rbp_data` reference is undefined in the provided file.
- `assets/gaussian-random-walks-reconstructed.ipynb`: newly reconstructed Python simulation inspired by the 2024 Math IA, tested for valid shapes; **not** a verbatim recovery of the original Python code.
- CITRUS `https://github.com/tgholipour/brain_dash` was not accessible publicly at review time, so a live link was not added. Get permission before sharing lab code or data.

Connected GitHub account in this ChatGPT session is **not** `sgajri`; no changes were made to any GitHub account.

### CITRUS screenshot gallery

Four user-provided screenshots were added to the CITRUS card: 3D comparison, 2D comparison, cortical parcellation, and ROI rankings. The linked `sgajri/sirisha_brain_dash` repository is not yet public and is deliberately not linked as a working public source. Confirm lab approval to publish any screenshots and underlying sample identifiers before deploying.

Version 7: added approved Triton NeuroTech gesture demo, test setup and hardware iteration images, plus updated CITRUS prototype attribution. Only publish photographs and research material when sharing rights are confirmed.

## V16 updates

- Replaced em dashes with plain hyphens in site copy and metadata.
- Removed the eight-point glyph that resembled a third-party AI brand symbol, including in the header, experience list, and contact section. Contact text is more personal.
- Reworked the Math IA random walk. The 3D mode now models genuinely three-dimensional particle positions and renders them with a rotatable perspective camera, depth-scaled points, and a reference cube. Drag to orbit, scroll to zoom, or use arrow keys when the canvas is focused. This is a custom self-contained browser renderer, not an external 3D library or a physics-accurate gas simulation.
