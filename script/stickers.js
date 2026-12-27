(() => {
  const svg = (box, body) =>
    `<svg viewBox="${box}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const edge = 'stroke="#fff" stroke-width="5" paint-order="stroke"';
  const line = 'fill="none" stroke="#8c1f2c" stroke-width="3.5"';
  const ART = {
    heart: svg(
      "0 0 60 54",
      `<path ${edge} fill="#e8607a" d="M30 50C8 36 3 24 6 14c4-12 19-12 24 0 5-12 20-12 24 0 3 10-2 22-24 36Z"/>`,
    ),
    sparkle: svg(
      "0 0 60 60",
      `<path ${edge} fill="#f4b740" d="M30 3q4 23 27 27-23 4-27 27-4-23-27-27Q26 26 30 3Z"/>`,
    ),
    chip: svg(
      "0 0 50 50",
      `<path ${edge} fill="#5a2e1c" d="M25 4C31 18 46 25 43 36S7 50 6 37 20 18 25 4Z"/>`,
    ),
  };
  const arrowDown = svg(
    "0 0 90 60",
    `<path ${line} d="M8 4c2 30 30 46 70 40M65 33l14 11-16 10"/>`,
  );
  const arrowUp = svg(
    "0 0 90 60",
    `<path ${line} d="M82 56C74 24 46 8 10 16M24 5 9 16l15 11"/>`,
  );

  // x/y = position (% of section, or px when a string), w = size, r = tilt, wide = desktop only
  const STICKERS = {
    ".hero": [
      { art: "heart", x: 31, y: 21, w: 52, r: -14 },
      { art: "sparkle", x: 71, y: 14, w: 46, r: 8 },
      { art: "chip", x: 68, y: 89, w: 34, r: 25 },
      {
        note: "baked with love!",
        arrow: arrowUp,
        x: 69,
        y: 75,
        r: -6,
        wide: true,
      },
    ],
    ".menu": [
      {
        note: "pick your favourite",
        arrow: arrowDown,
        x: 17,
        y: "100px",
        r: -7,
      },
      { art: "heart", x: 80, y: "90px", w: 56, r: 14 },
      { art: "sparkle", x: 91, y: "160px", w: 40, r: 0, wide: true },
    ],
  };

  Object.entries(STICKERS).forEach(([selector, list]) => {
    const section = document.querySelector(selector);
    if (!section) return;
    list.forEach((s) => {
      const el = section.appendChild(document.createElement("div"));
      el.className = `sticker sticker--${s.note ? "note" : "art"}${s.wide ? " sticker--wide" : ""}`;
      el.setAttribute("aria-hidden", "true");
      el.innerHTML = s.note ? s.note + s.arrow : ART[s.art];
      el.style.left = `${s.x}%`;
      el.style.top = typeof s.y === "string" ? s.y : `${s.y}%`;
      el.style.setProperty("--w", `${s.w || 0}px`);
      el.style.setProperty("--r", `${s.r}deg`);
    });
  });
})();
