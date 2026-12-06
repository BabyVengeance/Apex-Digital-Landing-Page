# Active Session Tracker

## Latest change (2026-12-06)
- Vector AI chatbot removed (chatbot-rag.js, worker.js, functions/api/chat.js, its CSS and JS, the Gemini CSP host).
- Typebot Speed-to-Lead bubble live: bot `apex-speed-to-lead` on typebot.co, gold AD launcher with a text label, closes on outside click or Escape. Bot content is managed from the Growth Engine boilerplate repo (`templates/typebot`, `context/clients/apex-test`).

## Session Goal
Integrate 2 newly completed live projects (`newyoumedical.co.za` and `humanaidsa.co.za`) into the Apex Digital platform while strictly preserving Dr. Susan Johnson as the flagship spotlight build. Position New You Medical directly below Dr. Susan Johnson, followed by Human Aid SA.

## What Was Accomplished
1. **Portfolio Expansion with Exact Hierarchy**:
   - Preserved **Dr. Susan Johnson** (`drsusanjohnson.co.za`) as the sole Flagship Spotlight Build with its responsive phone/desktop browser mockup showcase.
   - Positioned **New You Medical Aesthetics** (`newyoumedical.co.za`) directly below Dr. Susan Johnson as Item 01 in the interactive master works list (`.works-list-container`).
   - Positioned **Human Aid SA** (`humanaidsa.co.za`) directly below New You Medical as Item 02.
   - Renumbered remaining studio builds sequentially (03 Compass Logistics through 08 Jobe Gas).
2. **Asset Conversion & Optimization**:
   - Processed uploaded screenshots into ultra-optimized WebP hover preview assets:
     - `assets/images/NYM screenshot.png` -> `assets/images/preview_newyoumedical.webp` (67 KiB)
     - `assets/images/human Aid SA snapshot.png` -> `assets/images/preview_humanaidsa.webp` (70 KiB)
   - Linked both via `data-preview` for desktop spring-lerp floating previews.
3. **Structured Data & AI Visibility Updates**:
   - Updated Schema.org `ItemList` (`#portfolio-list`) in `index.html` with full entity metadata and descriptions for both deployments.
   - Synchronized `llms.txt` and `context/business_intel.md`.
