// Shared falling-letters background.
if (!document.getElementById("letterGlitch")) {
  const c = document.createElement("canvas");
  c.id = "letterGlitch";
  c.setAttribute("aria-hidden", "true");
  document.body.prepend(c);
  const st = document.createElement("style");
  st.textContent = "html{background:#000}body{background:transparent!important}#letterGlitch{position:fixed;inset:0;z-index:-1;width:100%;height:100%;pointer-events:none;opacity:.42}@media print{#letterGlitch{display:none}html{background:#fff}body{background:#fff!important}}";
  document.head.append(st);
}
/* Letter glitch background */
    (function () {
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const canvas = document.getElementById("letterGlitch");
      const ctx = canvas && canvas.getContext("2d");
      if (!ctx) return;
      const COLORS = ["#14532d", "#14532d", "#1f7a45", "#1f7a45", "#61dca3", "#d9ffe9"];
      const SECRET = "01001001 00100000 01110011 01110100 01101001 01101100 01101100 00100000 01101101 01101001 01110011 01110011 00100000 01111001 01101111 01110101 00100000 01100001 01101110 01100100 00100000 01001001 00100000 01101100 01101111 01110110 01100101 00100000 01111001 01101111 01110101 00101100 00100000 01000101 01110110 01100101 01101100 01111001 01101110 00101110".split(" ");
      const AMOUNT = 0.5, SPEED = 1, FLOW = 0.5;
      const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$&*()-_+=/[]{};:<>.,";
      const CW = 14, CH = 22;
      let w = 0, h = 0, cols = 0, cells = [], tears = [], last = 0, offset = 0;
      const pick = (list) => list[Math.floor(Math.random() * list.length)];
      const cell = () => ({ c: pick(CHARS), color: pick(COLORS) });
      // Most rows are noise. Every 4th row carries part of something, top to bottom.
      let rowCount = 0, part = -1;
      const newRow = () => {
        const row = Array.from({ length: cols }, cell);
        rowCount++;
        const size = Math.max(1, Math.min(4, Math.floor((cols - 2) / 8)));
        const parts = Math.ceil(SECRET.length / size);
        if (rowCount % 4) return row;
        if (part < -5) part = parts - 1;
        if (part >= 0) {
          const bits = SECRET.slice(part * size, (part + 1) * size).join("");
          const start = 1 + Math.floor(Math.random() * Math.max(1, cols - bits.length - 1));
          [...bits].forEach((bit, k) => { if (row[start + k]) Object.assign(row[start + k], { c: bit, keep: true }); });
        }
        part--;
        return row;
      };
      const draw = (now) => {
        ctx.clearRect(0, 0, w, h);
        ctx.font = "16px monospace";
        ctx.textBaseline = "top";
        tears = tears.filter((t) => now - t.t < 600);
        cells.forEach((item, i) => {
          const x = (i % cols) * CW;
          const y = Math.floor(i / cols) * CH - (CH - offset);
          let shift = 0;
          for (const t of tears) {
            if (Math.abs(y - t.y) < 70) shift += (Math.floor(y / CH) % 2 ? 1 : -1) * 60 * (1 - (now - t.t) / 600);
          }
          ctx.fillStyle = item.color;
          ctx.fillText(item.c, x + shift, y);
        });
      };
      const loop = (now) => {
        requestAnimationFrame(loop);
        const gap = now - last;
        if (gap < 60 / SPEED) return;
        last = now;
        offset += FLOW * Math.min(gap, 100) * 0.03;
        while (offset >= CH) {
          offset -= CH;
          cells.splice(-cols, cols);
          cells.unshift(...newRow());
        }
        const changes = Math.ceil(cells.length * AMOUNT * 0.08);
        for (let i = 0; i < changes; i++) {
          const target = pick(cells);
          if (!target.keep) Object.assign(target, cell());
        }
        draw(now);
      };
      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = window.innerWidth;
        h = window.innerHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        cols = Math.ceil(w / CW);
        rowCount = 0;
        part = -1;
        cells = [];
        for (let r = Math.ceil(h / CH) + 2; r > 0; r--) cells.unshift(...newRow());
        draw(performance.now());
      };
      window.addEventListener("resize", resize);
      resize();
      if (prefersReducedMotion) return;
      window.addEventListener("pointerdown", (e) => { tears.push({ y: e.clientY, t: performance.now() }); });
      requestAnimationFrame(loop);
    })();
