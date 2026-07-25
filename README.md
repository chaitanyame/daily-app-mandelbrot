# Mandelbrot Explorer

An interactive, real-time Mandelbrot set fractal viewer built with vanilla HTML/CSS/JS and Canvas 2D.

## Features

- **Infinite zoom** — click to zoom in (2×), shift+click to zoom out
- **Pan** — click and drag to navigate
- **Scroll zoom** — mouse wheel for fine-grained zoom
- **Touch support** — pinch-to-zoom and drag on mobile
- **5 color palettes** — Rainbow, Fire, Ice, Neon, Grayscale
- **Smooth coloring** — continuous color gradient with normalized iteration count
- **Adaptive iterations** — more iterations at deeper zoom levels
- **Mobile responsive** — works on any screen size

## How to Run

```bash
# Serve locally
python3 -m http.server 8765 --directory .
# Open http://localhost:8765
```

No build tools, no dependencies — just open the HTML file in any modern browser (though ES module imports require an HTTP server).

## Controls

| Action | Desktop | Mobile |
|--------|---------|--------|
| Zoom in | Click | Double-tap |
| Zoom out | Shift+Click | Two-finger tap |
| Pan | Click + drag | Drag |
| Fine zoom | Scroll wheel | Pinch |
| Reset | Reset button | — |
| Color scheme | Palette dropdown | — |
