/* A cropped photo, centred on what it's of (Danielle, 14 Dec 2026).
 *
 * The Worker says where a picture's point of interest is (photoFocus: the
 * main face, or the subject), as a percentage across and down. A box that
 * shows the picture with background-size: cover is then positioned so that
 * point sits in the middle of the box, as far as the picture's edges allow.
 * That needs the picture's own shape, so it is measured once it has loaded,
 * and worked out again when the box changes size.
 *
 * With no focus the box keeps whatever position its own styles give it.
 */
const sizes = new Map();
function sizeOf(src) {
  if (!sizes.has(src)) {
    sizes.set(src, new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img.naturalWidth && img.naturalHeight ? { w: img.naturalWidth, h: img.naturalHeight } : null);
      img.onerror = () => resolve(null);
      img.src = src;
    }));
  }
  return sizes.get(src);
}

/* The background-position that puts the point at the box's centre. */
export function focusPosition(img, box, focus) {
  const scale = Math.max(box.w / img.w, box.h / img.h);
  const along = (f, full, shown) => {
    const over = full * scale - shown;                 // how much is cropped off on this axis
    if (over <= 0.5) return 50;
    const p = ((f / 100) * full * scale - shown / 2) / over;
    return Math.round(Math.min(1, Math.max(0, p)) * 1000) / 10;
  };
  return `${along(focus.x, img.w, box.w)}% ${along(focus.y, img.h, box.h)}%`;
}

const watched = new WeakMap();
export async function applyFocus(el, src, focus) {
  if (!el) return;
  if (watched.has(el)) { watched.get(el).disconnect(); watched.delete(el); }
  if (!src || !focus || !Number.isFinite(Number(focus.x)) || !Number.isFinite(Number(focus.y))) { el.style.backgroundPosition = ''; return; }
  const img = await sizeOf(src);
  if (!img) return;
  const place = () => {
    const r = el.getBoundingClientRect();
    if (r.width && r.height) el.style.backgroundPosition = focusPosition(img, { w: r.width, h: r.height }, focus);
  };
  place();
  if (typeof ResizeObserver !== 'undefined') { const ro = new ResizeObserver(place); ro.observe(el); watched.set(el, ro); }
}
