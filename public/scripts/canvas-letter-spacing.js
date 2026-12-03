/* =============================================================
   Canvas letter-spacing for browsers that don't have it
   =============================================================
   Every download, thumbnail and published picture is drawn on a canvas, and
   a text box's letter spacing reaches it through ctx.letterSpacing. Safari
   only gained that in 18.4 (2025). An older Safari silently ignores it, so
   tightened text is drawn at normal width: a justified heading, placed word
   by word where the Studio put each word, came out with every word running
   into the next ("Section21Isn'tYourExitRouteAnymore"). Rhiannon Dodge, TLE
   Dec Social Challenge Day 4, 3 Dec 2026 (Danielle).

   Where the canvas lacks it, this gives it one: ctx.letterSpacing is kept,
   and measureText, fillText and strokeText add the spacing themselves,
   letter by letter. Each letter's place is measured from the run before it,
   so pairs keep their kerning. Browsers that have it are left untouched. */

(function () {
  if (typeof CanvasRenderingContext2D === "undefined") return;
  const protos = [CanvasRenderingContext2D.prototype];
  if (typeof OffscreenCanvasRenderingContext2D !== "undefined") protos.push(OffscreenCanvasRenderingContext2D.prototype);

  protos.forEach(function (P) {
    if ("letterSpacing" in P) return;            // the browser does it itself
    const store = new WeakMap();                  // context -> spacing in px
    const origMeasure = P.measureText, origFill = P.fillText, origStroke = P.strokeText;
    const spacingOf = function (ctx) { return store.get(ctx) || 0; };

    Object.defineProperty(P, "letterSpacing", {
      configurable: true,
      get: function () { return spacingOf(this) + "px"; },
      set: function (v) {
        // Lengths in px, as every caller here writes them. Anything else
        // ("normal", junk) means none.
        const n = parseFloat(v);
        store.set(this, isFinite(n) && /px\s*$/i.test(String(v).trim()) ? n : 0);
      },
    });

    // Copied onto a plain object: a real TextMetrics can't be given a new width.
    const METRICS = ["actualBoundingBoxLeft", "actualBoundingBoxRight", "actualBoundingBoxAscent",
      "actualBoundingBoxDescent", "fontBoundingBoxAscent", "fontBoundingBoxDescent",
      "emHeightAscent", "emHeightDescent", "alphabeticBaseline", "hangingBaseline", "ideographicBaseline"];

    P.measureText = function (text) {
      const m = origMeasure.call(this, text);
      const ls = spacingOf(this);
      if (!ls) return m;
      const n = Array.from(String(text)).length;
      const out = { width: m.width + ls * n };
      METRICS.forEach(function (k) { if (m[k] != null) out[k] = m[k]; });
      if (out.actualBoundingBoxRight != null) out.actualBoundingBoxRight += ls * Math.max(0, n - 1);
      return out;
    };

    const spaced = function (orig) {
      return function (text, x, y, maxWidth) {
        const ls = spacingOf(this);
        const chars = Array.from(String(text));
        if (!ls || chars.length < 2) {
          return maxWidth == null ? orig.call(this, text, x, y) : orig.call(this, text, x, y, maxWidth);
        }
        // Where the line starts, from the alignment, as the browser would.
        const total = origMeasure.call(this, String(text)).width + ls * chars.length;
        const align = this.textAlign;
        const rtl = this.direction === "rtl";
        let start = x;
        if (align === "center") start = x - total / 2;
        else if (align === "right" || (align === "end" && !rtl) || (align === "start" && rtl)) start = x - total;
        this.textAlign = "left";
        try {
          let run = "";
          for (let i = 0; i < chars.length; i++) {
            const at = start + (run ? origMeasure.call(this, run).width : 0) + ls * i;
            orig.call(this, chars[i], at, y);
            run += chars[i];
          }
        } finally { this.textAlign = align; }
      };
    };
    P.fillText = spaced(origFill);
    P.strokeText = spaced(origStroke);
  });
})();
