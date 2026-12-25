/* Which way does your window face? The same three paints under the light of a north, east, south or west
   window, running from morning to evening. Advice text comes from this site's own color page. */
(function () {
  "use strict";
  var b = document.getElementById("room-light"); if (!b) { return; }
  var cv = b.querySelector("canvas"), g = cv.getContext && cv.getContext("2d"), t = b.querySelector("[data-t]"), go = b.querySelector("[data-go]"), bt = Array.prototype.slice.call(b.querySelectorAll("[data-w]"));
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var A = { North: ["North light: even, cool, bluish all day.", "Usually works: warm whites, creamy neutrals, warm greige."], East: ["East light: warm in the morning, cooler after lunch.", "Usually works: colors that look good in both. Test at 8 a.m. and 4 p.m."], South: ["South light: bright and warm most of the day.", "Usually works: cooler grays, soft greens, nearly any white."], West: ["West light: neutral until late day, then a strong orange glow.", "Usually works: muted tones. Avoid hot yellows and oranges."] };
  /* light through the day: morning, noon, evening = red, green, blue, strength of the sun patch */
  var K = { North: [[0.80, 0.88, 1.00, 0], [0.88, 0.94, 1.03, 0], [0.74, 0.81, 0.96, 0]], East: [[1.10, 0.96, 0.76, 1], [0.95, 0.96, 0.96, 0.1], [0.76, 0.80, 0.90, 0]], South: [[0.98, 0.93, 0.84, 0.5], [1.08, 1.03, 0.94, 0.9], [1.02, 0.92, 0.78, 0.5]], West: [[0.82, 0.86, 0.92, 0], [0.95, 0.95, 0.95, 0.1], [1.14, 0.84, 0.54, 1]] };
  var P = [[238, 232, 218], [186, 178, 164], [150, 168, 150]], w = "North", day = 0.1, raf = 0, last = 0, seen = false, W = 0, H = 0, gr = null;
  function mix(a, c, k) { return a.map(function (x, i) { return x + (c[i] - x) * k; }); }
  function light() { var k = K[w], d = day * 2; return d < 1 ? mix(k[0], k[1], d) : mix(k[1], k[2], d - 1); }
  function css(c, l, m) { return "rgb(" + [0, 1, 2].map(function (i) { return Math.max(0, Math.min(255, Math.round(c[i] * l[i] * m))); }).join(",") + ")"; }
  function size() { W = cv.clientWidth; H = cv.clientHeight; if (!W) { return; } var d = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0);
    gr = document.createElement("canvas"); gr.width = gr.height = 128; var q = gr.getContext("2d"), im = q.createImageData(128, 128), i; for (i = 0; i < im.data.length; i += 4) { var v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 11; } q.putImageData(im, 0, 0); }
  function draw() {
    if (!W) { return; } var l = light(), F = H * 0.86, i, q; g.fillStyle = css([236, 232, 224], l, 1); g.fillRect(0, 0, W, H);
    /* three roller-wide samples on the wall, edges a little uneven */
    var sw = W * 0.235; for (i = 0; i < 3; i++) { var x = W * (0.075 + i * 0.295), y0 = H * 0.13, y1 = H * 0.70, k, n = 30; g.fillStyle = css(P[i], l, 1); g.beginPath(); g.moveTo(x, y0);
      for (k = 0; k <= n; k++) { g.lineTo(x + sw * k / n, y0 + Math.sin(k * 0.5 + i * 2) * H * 0.003); } for (k = 0; k <= n; k++) { g.lineTo(x + sw + Math.sin(k * 0.6 + i) * W * 0.0018, y0 + (y1 - y0) * k / n); } for (k = n; k >= 0; k--) { g.lineTo(x + sw * k / n, y1 + (Math.sin(k * 0.55 + i * 2.1) * 0.010 + Math.abs(Math.sin(k * 7.3 + i * 5)) * 0.007) * H); } g.closePath(); g.fill();
      for (k = 0; k < 7; k++) { g.fillStyle = k % 2 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.02)"; g.fillRect(x + sw * k / 7, y0 + 3, sw / 7, y1 - y0 - 8); } }
    /* room falloff away from the window on the left */
    q = g.createLinearGradient(0, 0, W, H * 0.4); q.addColorStop(0, "rgba(255,255,255,.10)"); q.addColorStop(0.5, "rgba(60,50,40,.05)"); q.addColorStop(1, "rgba(40,34,30,.26)"); g.fillStyle = q; g.fillRect(0, 0, W, H);
    /* sun patch from a paned window slides across as the day moves */
    if (l[3] > 0.02) { g.save(); g.globalCompositeOperation = "soft-light"; var e = w === "West" ? 1 - day : day, ox = W * (-0.05 + 0.55 * (w === "South" ? day : e)), oy = H * (0.10 + 0.16 * Math.abs(day - 0.5)), pw = W * 0.17, ph = H * 0.27, sk = 0.34, r, c; g.filter = "blur(" + Math.round(W / 130) + "px)"; g.fillStyle = "rgba(255," + (w === "South" ? 240 : 206) + "," + (w === "South" ? 205 : 140) + "," + (0.95 * l[3]) + ")";
      for (r = 0; r < 2; r++) { for (c = 0; c < 2; c++) { var px = ox + c * (pw + 7), py = oy + r * (ph + 7); g.beginPath(); g.moveTo(px, py + (px - ox) * sk); g.lineTo(px + pw, py + (px + pw - ox) * sk); g.lineTo(px + pw, py + ph + (px + pw - ox) * sk); g.lineTo(px, py + ph + (px - ox) * sk); g.closePath(); g.fill(); g.fill(); } } g.restore(); }
    if (gr) { g.fillStyle = g.createPattern(gr, "repeat"); g.fillRect(0, 0, W, F); }
    /* baseboard and floor */
    g.fillStyle = css([246, 244, 238], l, 0.97); g.fillRect(0, F, W, H * 0.055); g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(0, F - 1, W, 1.5); q = g.createLinearGradient(0, F, 0, H); q.addColorStop(0, css([118, 82, 52], l, 0.8)); q.addColorStop(1, css([158, 112, 72], l, 1)); g.fillStyle = q; g.fillRect(0, F + H * 0.055, W, H);
    /* clock */
    var hr = 7 + day * 11, lab = (Math.floor(hr) % 12 || 12) + (hr < 12 ? " a.m." : " p.m."), fs = Math.max(13, W * 0.028); g.font = "700 " + fs + "px Figtree,system-ui,sans-serif"; g.fillStyle = "rgba(255,255,255,.86)"; var tw = g.measureText(lab).width; g.fillRect(W - tw - fs * 1.6, fs * 0.5, tw + fs, fs * 1.7); g.fillStyle = "#1a2620"; g.fillText(lab, W - tw - fs * 1.1, fs * 1.68);
  }
  function tick(n) { raf = 0; if (!seen || document.hidden) { return; } if (n - last > 40) { day += Math.min(0.02, (n - last) / 9000); if (day > 1.12) { day = -0.0; } last = n; var d = day; day = Math.min(1, d); draw(); day = d; } raf = requestAnimationFrame(tick); }
  function run() { if (g && seen && !raf && !calm) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  bt.forEach(function (x) { x.addEventListener("click", function () { w = x.getAttribute("data-w"); bt.forEach(function (z) { z.setAttribute("aria-pressed", String(z === x)); }); t.innerHTML = "<p><b>" + A[w][0] + "</b></p><p>" + A[w][1] + "</p>"; go.textContent = "Price my " + w.toLowerCase() + " room"; day = w === "West" ? 0.55 : w === "East" ? 0 : 0.25; if (g) { draw(); } }); });
  go.addEventListener("click", function () { var f = document.getElementById("l-msg"), s = document.getElementById("l-work"), n = "Room faces " + w.toLowerCase() + ", please suggest colors. ", re = /Room faces \w+, please suggest colors\. /; if (f) { f.value = re.test(f.value) ? f.value.replace(re, n) : f.value + n; } if (s) { s.value = "Interior painting"; } });
  if (!g) { return; } size(); day = calm ? 0.5 : 0; draw(); if ("IntersectionObserver" in window) { new IntersectionObserver(function (e) { seen = e[0].isIntersecting; run(); }, { threshold: 0.15 }).observe(cv); } document.addEventListener("visibilitychange", run); addEventListener("resize", function () { if (cv.clientWidth !== W) { size(); draw(); } });
})();
