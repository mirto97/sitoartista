# ADR-003 · Framework and animation: Astro + GSAP

- **Status:** Accepted (PO, 2026-10-08). Amended by D39 (PO, 2026-10-11).
- **Decision:** Astro with static output; interactive scenes as small client-side islands. Animation with GSAP and CSS; the home opens with a progressive brush reveal of the Esterno in code, and the fly-in is a zoom in code on the flat Esterno (ADR-007, D27, D31); walks and turns are also zoom and pan in code on flat frames (D39); no video clips.
- **Why:** paintings live as Markdown + images in the repo; fast pages; GSAP including all former paid plugins is free for commercial use under its standard license.
- **Consequences:** fonts and libraries are self-hosted; every animation has a `prefers-reduced-motion` alternative and a skip option. Scenes are layered (ADR-007).
- **Source:** gsap.com/community/standard-license.
