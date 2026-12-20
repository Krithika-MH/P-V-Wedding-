# Couple Artwork Slot

- `demo-couple.png` is a generic illustration used in the public open-source template preview.
- To use your own personalized illustration or reference photo privately (ignored by Git):
  1. Place your files inside `app/public/personal/`:
     - `couple-illustrated.png` (illustrated couple)
     - `couple-reference.png` (fallback reference photo)
     - `wallpaper-emerald.png` (optional phone wallpaper 1)
     - `wallpaper-maroon.png` (optional phone wallpaper 2)
  2. Point `coupleImage`, `coupleFallbackImage`, etc. in `app/src/config.local.js` to `/personal/...`.
