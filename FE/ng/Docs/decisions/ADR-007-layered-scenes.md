# ADR-007 · Layered scenes and a code-driven fly-in

- **Status:** Accepted (PO, 2026-10-09) — decision log D26, D27. Narrowed by D31 (PO, 2026-10-09): Esterno and Ingresso are flat frames; layering applies to the "Dimmi il tuo quadro" paintings (0.5).
- **Context:** Scene art will change over time: the interiors are fictional and open to revision (D25), and ambient animals alternate (D24). A flat image or a video clip has to be regenerated as a whole for every change.
- **Decision:**
  - Every scene asset is delivered as separate layers. Outside: sky and hills, house, garden and fences, lights. Rooms: room shell, furniture and props, each exit view, light. Each scene brief lists its layers. Animals (D24) are their own animated layers.
  - Mist, white edges and glows are code layers (CSS), not painted.
  - The fly-in is a zoom on the flat Esterno with a code mist, built with GSAP (ADR-003, D31), not a video clip.
- **Production rules:**
  - Layering starts only from an approved final frame.
  - Use the route with the least Photoshop: Firefly first, code where possible. The PM asks the PO before any Photoshop step.
  - Each layer is one transparent PNG in `assets/approved/`, named `<brief-id>-<slug>-<layer>.png`. The build generates the web sizes.
- **Consequences:**
  - Changing one element means replacing one layer.
  - Every animated layer has a `prefers-reduced-motion` alternative, and the fly-in has a skip option (ADR-003).
  - Layers add files and weight; the 0.9 performance pass sets a budget for them.
