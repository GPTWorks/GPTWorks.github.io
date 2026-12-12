# South Carolina Civil Rules — reading edition (self-hosted copy)

Six sections: Civil Rules (SCRCP), Elements of a Civil Claim, Greenville County Common Pleas,
Landlord & Tenant Act (S.C. Code Title 27, Ch. 40), Court Forms, and Motion tool.

The four readers and Court Forms keep their current behavior. Motion tool is a local
checklist filler for Greenville Common Pleas only. It does not search the site or draft
an argument.

## Open it
Option A (recommended): run a tiny local server from this folder, then visit http://localhost:8000
    cd sc-civil-rules
    python3 -m http.server 8000

Option B: double-click index.html. Works offline from disk too (data loads from data/*.js).

Any static host (GitHub Pages, Netlify, Cloudflare Pages, a USB stick) works; all links are relative.

## Where your work is stored
Saved research and the argument notepad are stored in this browser (localStorage), on this device only.
Motion tool cases and motions use a separate key, `sc-motion-cases-v1`, in the same browser.
Clearing browser data erases them, so download the PDF, markdown, or plain text to keep a copy.

## Tests
From the repository root (Node 18+):

    node --test sc-civil-rules/tests/*.test.js

## Files
index.html, elements.html, greenville.html, landlord-tenant-act.html, court-forms.html, motion-tool.html: pages
style.css: theme | app.js, claims.js, local.js, act.js: section readers
research.js: saved research | notepad.js: argument notepad | reading-help.js: plain-language guides and dictionary
motion-*.js: motion tool libraries | motion-checklists.json: handwritten checklists
rules.json, claims.json, greenville.json, act.json, reading-guides.json: verbatim data as published on the original site
greenville-order.pdf: Feb. 13, 2026 order | data/*.js: same data wrapped for file:// use | local-data.js: file:// loader
