# Studio privacy hardening — review scope

Status: review in progress. Do not merge until CI and functional acceptance are reviewed.

## Controls
- Opaque-origin iframe; no forms, popups, top navigation or same-origin privilege. Explicit denial of clipboard, camera, microphone and location delegation.
- Editor CSP connect-src none. Trusted wrapper fetches and SHA-256 verifies all selected editor assets before opening the iframe. After that, the private MessagePort accepts only integer asset indices and serves in-memory copies. No user URL, request body, headers or file data are forwarded.
- Dedicated module workers inherit blob CSP and use the same memory broker; nested workers and common network APIs are blocked.
- All generated layout pages receive CSP and no-referrer; existing private tool connection policy remains unchanged. The studio wrapper permits same-origin reads for initialization.
- Release ZIP hashes are pinned; published asset manifests inventory file hashes and JS/CSS network API indicators. Extra HTML and service-worker files are excluded. The indicator scan is not proof of safety.
- Full license and third-party notice text is escaped into a compact disclosure at the bottom of each individual studio page. Original release link remains available there.
- Korean preference is offered only for the four pinned upstream releases with a Korean translation catalog: PhotoCraft, PdfCraft, VectorCraft, FilmCraft. It sets the sandbox's locale preference and does not call a translation API. Font support and untranslated strings may cause fallback to English.

## Source review and limitations
Reviewed EveryHub wrapper, build pipeline, page CSP, background-removal worker, browser audit and pinned upstream web entry points and language catalogs. PhotoCraft uses local pickers/downloads and lazy fonts; PdfCraft has optional host bridge and URL import; VectorCraft/LightCraft have optional host bridges; FilmCraft/EffectCraft have browser storage and service-worker features. EveryHub does not enable host mode. No complete audit of transitive Rust crates, generated JS or WASM, or reproducible-build attestation was performed.

The site's static resources still download from GitHub Pages. Same-origin script/image/font resource loads and iframe self-navigation are not entirely eliminated by meta CSP, and GitHub Pages does not offer arbitrary response security headers. Browser extensions, OS clipboard, cloud-synced download folders and hosting access logs are outside this boundary. This is not a guarantee against a hostile upstream binary or covert timing channels. Memory preloading increases initial load and RAM; check mobile constraints.

## Acceptance checklist
Use synthetic files only. For each app, initialize while connected, disconnect, open a real fixture, visibly edit, save/export, validate output bytes and assert zero HTTP/WebSocket requests. Close editor before reconnecting. Repeat for PhotoCraft (PNG/PSD), PdfCraft (PDF), VectorCraft (SVG), FilmCraft (video/project), LightCraft (JPEG/RAW), DesignCraft (document/PDF), EffectCraft (project/media). Also check lazy fonts/codecs and clipboard-denial behavior. Automated boundary checks and existing five-profile audit are required; a successful boundary probe does not equal full editor-specific acceptance.

## FilmCraft v0.21.1 export blocker (CI run 50477373268)
The H.264 encoder attempts to construct a Rayon thread pool even with a single thread on wasm32-unknown-unknown. The pinned dependency craft-libs a4db799563c9ccd7217e1731ec34c58f6ba57248, crates/video/src/h264/encode/mod.rs lines 626–639, constructs the pool under feature=threads without a wasm guard. The latest stable FilmCraft release remains v0.21.1. Do not weaken iframe/CSP or replace the pinned binary with an unreviewed build. The audit now collects errors per editor, still fails on H.264 export, independently probes Motion JPEG MOV using actual output validated with ffprobe, and continues checking remaining editors. MOV is not yet verified. A source-level single-thread encoder fix and a rebuilt/audited binary are still needed for H.264. The wrapper warns users about this limitation.
