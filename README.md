# Bhargava Sood — AI & Data Science Portfolio

Scroll-led editorial portfolio built with semantic HTML5, modern CSS3, and GSAP + ScrollTrigger + Lenis.

## Architecture

- `index.html` — 12-section progressive portfolio layout (`Hero → Recruiter Snapshot → About → Journey → Skills → Featured Work → More Experiments → Highlights → Resume CTA → Contact → Footer`) with `Person` JSON-LD, Open Graph metadata, and WCAG 2.2 AA semantics.
- `style.css` — Stone editorial palette (`#F4F2EC` / `#111318`) with contrasting dark horizontal showcase (`#101217`), electric cobalt (`#1E50DB`) and emerald data-line (`#107D56`) accents, `Syne` + `Manrope` typography, and `prefers-reduced-motion` guards.
- `script.js` — `gsap.matchMedia()` responsive scroll choreography, pinned Journey & Skills sections, desktop horizontal Featured Work gallery, accessible `<dialog>` modal with Lenis pause/focus restoration, live IST clock, and client-side inquiry draft workflow.
- `Photos/`, `assets/`, `ref/` — Optimized WebP/JPEG portrait (`bhargava-photo.webp`, `bhargava-photo.jpg`) alongside original assets, certificates, and resume PDF.

## Local Development

```powershell
# Syntax check
npm run check:js

# Local static preview at http://localhost:8765/
npm run preview
```

## Deploy to Vercel

```powershell
npx vercel --prod
```

Or connect your GitHub repository (`Bhargavasood07/Portfolio-2.0`, `main` branch, Framework Preset: **Other**, Root Directory: `./`) in the Vercel dashboard for automatic deployments.
