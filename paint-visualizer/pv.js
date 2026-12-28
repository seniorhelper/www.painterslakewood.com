/* Paint preview tool. Runs entirely in the browser: photos and camera frames never leave the device
   unless the visitor chooses to attach a preview to an estimate request. */
(function () {
  "use strict";
  var root = document.querySelector("[data-pv]");
  if (!root || root.__pv) { return; }
  root.__pv = true;

  var BRAND = root.getAttribute("data-brand") || "";
  var FORM = root.getAttribute("data-form") || "";
  var DEMO = root.getAttribute("data-demo") || "";
  var MAXPX = 1100, LIVEPX = 480;

  var PALETTE = [
    ["Whites", [["Soft white", "#f3efe6"], ["Bright white", "#f7f7f4"], ["Cream", "#efe6d0"], ["Linen", "#e8dfcf"]]],
    ["Neutrals", [["Greige", "#cfc6b5"], ["Warm gray", "#b8b1a4"], ["Pale gray", "#d5d6d2"], ["Stone", "#9c978b"], ["Taupe", "#a39382"], ["Charcoal", "#474a4f"]]],
    ["Warm", [["Sand", "#d9c3a0"], ["Clay", "#b7775a"], ["Terracotta", "#a9573c"], ["Butter", "#ecd893"], ["Blush", "#e3c0b4"], ["Barn red", "#7d2f28"]]],
    ["Cool", [["Sage", "#a9b59b"], ["Olive", "#72754e"], ["Forest", "#33503f"], ["Mist blue", "#b9cdd3"], ["Slate blue", "#5f7c8c"], ["Navy", "#23344d"]]],
    ["Deep", [["Teal", "#2f6a6a"], ["Plum", "#5a3a4d"], ["Espresso", "#3d2e27"], ["Black", "#1d1e20"]]]
  ];

  var css = "" +
    ".pv{--a:var(--pv-accent,#c33a09);--ink:var(--pv-ink,#14161d);--line:var(--pv-line,#d7dae0);--bg:var(--pv-bg,#fff);--soft:var(--pv-soft,#f3f4f6);--r:var(--pv-radius,10px);color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:var(--r);padding:16px;max-width:1080px;margin:0 auto;font-size:16px;line-height:1.45;text-align:left}" +
    ".pv *{box-sizing:border-box}" +
    ".pv-grid{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(260px,1fr);gap:18px;align-items:start}" +
    "@media(max-width:860px){.pv-grid{grid-template-columns:1fr}.pv{padding:12px}}" +
    ".pv-stage{position:relative;background:#101114;border-radius:calc(var(--r) - 2px);overflow:hidden;min-height:260px;display:flex;align-items:center;justify-content:center}" +
    ".pv-stage canvas{display:block;max-width:100%;touch-action:none;cursor:crosshair}" +
    ".pv-stage video{display:none}" +
    ".pv-start{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:22px;text-align:center;color:#fff;background:linear-gradient(160deg,#23262e,#101114)}" +
    ".pv-start p{margin:0;max-width:34ch;color:#e6e8ee;font-size:1rem}" +
    ".pv-start b{font-size:1.25rem;color:#fff}" +
    ".pv-btn{appearance:none;border:2px solid var(--ink);background:var(--bg);color:var(--ink);font:inherit;font-weight:700;padding:11px 16px;border-radius:8px;cursor:pointer;min-height:46px;line-height:1.2}" +
    ".pv-btn:hover{filter:brightness(.96)}.pv-btn:focus-visible,.pv-sw:focus-visible,.pv input:focus-visible{outline:3px solid var(--a);outline-offset:2px}" +
    ".pv-btn.pri{background:var(--a);border-color:var(--a);color:#fff}" +
    ".pv-btn.lite{background:#fff;border-color:#fff;color:#14161d}" +
    ".pv-btn.ghost{background:transparent;border-color:#fff;color:#fff}" +
    ".pv-btn[aria-pressed=true]{background:var(--ink);color:var(--bg)}" +
    ".pv-btn[disabled]{opacity:.45;cursor:not-allowed}" +
    ".pv-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}" +
    ".pv-bar{margin-top:10px}" +
    ".pv-hint{margin:10px 0 0;font-size:.95rem;color:var(--ink);background:var(--soft);border-radius:8px;padding:10px 12px;min-height:44px}" +
    ".pv-side h3{margin:0 0 6px;font-size:1.05rem;color:var(--ink)}" +
    ".pv-grp{margin:0 0 10px}.pv-grp span{display:block;font-size:.8rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--ink);opacity:.75;margin:0 0 5px}" +
    ".pv-sws{display:flex;flex-wrap:wrap;gap:7px}" +
    ".pv-sw{width:44px;height:44px;border-radius:8px;border:2px solid rgba(0,0,0,.28);cursor:pointer;padding:0;position:relative}" +
    ".pv-sw[aria-pressed=true]{box-shadow:0 0 0 3px var(--bg),0 0 0 6px var(--ink)}" +
    ".pv-cur{display:flex;align-items:center;gap:10px;margin:4px 0 12px;font-weight:700}" +
    ".pv-chip{width:38px;height:38px;border-radius:50%;border:2px solid rgba(0,0,0,.3);flex:none}" +
    ".pv-custom{display:flex;align-items:center;gap:10px;margin:0 0 12px;font-size:.95rem}" +
    ".pv-custom input[type=color]{width:54px;height:44px;border:2px solid var(--line);border-radius:8px;background:var(--bg);padding:2px;cursor:pointer}" +
    ".pv-rng{display:block;margin:0 0 12px;font-size:.95rem}.pv-rng input{width:100%;accent-color:var(--a);height:32px}" +
    ".pv-note{font-size:.9rem;margin:12px 0 0;color:var(--ink);opacity:.85}" +
    ".pv-live-tag{position:absolute;top:10px;left:10px;background:#fff;color:#14161d;font-weight:800;font-size:.8rem;padding:4px 9px;border-radius:6px;letter-spacing:.04em}" +
    ".pv-cross{position:absolute;width:54px;height:54px;margin:-27px 0 0 -27px;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 2px rgba(0,0,0,.55),inset 0 0 0 2px rgba(0,0,0,.55);pointer-events:none}" +
    ".pv [hidden]{display:none!important}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (txt != null) { e.textContent = txt; } return e; }
  function btn(label, cls) { var b = el("button", "pv-btn" + (cls ? " " + cls : ""), label); b.type = "button"; return b; }

  root.textContent = "";
  root.classList.add("pv");
  var grid = el("div", "pv-grid"), left = el("div"), side = el("div", "pv-side");
  var stage = el("div", "pv-stage");
  var canvas = el("canvas"); canvas.width = 960; canvas.height = 640;
  canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", "Paint preview. Add a photo, then tap a wall to color it.");
  var video = el("video"); video.setAttribute("playsinline", ""); video.muted = true;
  var liveTag = el("div", "pv-live-tag", "LIVE CAMERA (BETA)"); liveTag.hidden = true;
  var cross = el("div", "pv-cross"); cross.hidden = true;
  var start = el("div", "pv-start");
  start.appendChild(el("b", "", "See a color on your own wall"));
  start.appendChild(el("p", "", "Use a photo of your room or house, then tap the wall you want painted."));
  var sRow = el("div", "pv-row"); sRow.style.justifyContent = "center";
  var bPhoto = btn("Take or choose a photo", "lite"), bLive = btn("Live camera (beta)", "ghost"), bDemo = btn("Try a sample photo", "ghost");
  sRow.appendChild(bPhoto); sRow.appendChild(bLive); if (DEMO) { sRow.appendChild(bDemo); }
  start.appendChild(sRow);
  var file = el("input"); file.type = "file"; file.accept = "image/*"; file.hidden = true; file.setAttribute("aria-label", "Choose a photo of your room or house");
  stage.appendChild(canvas); stage.appendChild(video); stage.appendChild(liveTag); stage.appendChild(cross); stage.appendChild(start);
  left.appendChild(stage); left.appendChild(file);

  var bar = el("div", "pv-row pv-bar"); bar.hidden = true;
  var bFill = btn("Tap to paint"), bBrush = btn("Brush"), bErase = btn("Eraser"), bUndo = btn("Undo"), bClear = btn("Start over"), bCmp = btn("Hold to see before"), bNew = btn("New photo"), bFreeze = btn("Freeze this view", "pri");
  [bFill, bBrush, bErase].forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
  [bFill, bBrush, bErase, bUndo, bCmp, bClear, bNew, bFreeze].forEach(function (b) { bar.appendChild(b); });
  left.appendChild(bar);
  var hint = el("p", "pv-hint"); hint.setAttribute("role", "status"); hint.setAttribute("aria-live", "polite");
  hint.textContent = "Nothing is uploaded. Your photo stays on your device.";
  left.appendChild(hint);

  side.appendChild(el("h3", "", "Pick a color"));
  var cur = el("div", "pv-cur"), chip = el("span", "pv-chip"), curName = el("span");
  cur.appendChild(chip); cur.appendChild(curName); side.appendChild(cur);
  var swatches = [];
  PALETTE.forEach(function (g) {
    var w = el("div", "pv-grp"); w.appendChild(el("span", "", g[0]));
    var s = el("div", "pv-sws");
    g[1].forEach(function (c) {
      var b = el("button", "pv-sw"); b.type = "button"; b.style.background = c[1];
      b.setAttribute("aria-label", c[0]); b.setAttribute("aria-pressed", "false"); b.title = c[0];
      b.addEventListener("click", function () { setColor(c[1], c[0]); });
      swatches.push([b, c[1]]); s.appendChild(b);
    });
    w.appendChild(s); side.appendChild(w);
  });
  var cw = el("label", "pv-custom"), ci = el("input"); ci.type = "color"; ci.value = "#5f7c8c";
  cw.appendChild(ci); cw.appendChild(el("span", "", "Or pick any color")); side.appendChild(cw);
  ci.addEventListener("input", function () { setColor(ci.value, "Custom " + ci.value.toUpperCase()); });
  var tl = el("label", "pv-rng"); tl.appendChild(el("span", "", "How far the paint spreads"));
  var tol = el("input"); tol.type = "range"; tol.min = "4"; tol.max = "60"; tol.value = "24"; tl.appendChild(tol); side.appendChild(tl);
  var act = el("div", "pv-row");
  var bSave = btn("Save picture"), bSend = btn("Send with my free estimate", "pri");
  bSave.disabled = true; bSend.disabled = true;
  act.appendChild(bSend); act.appendChild(bSave); side.appendChild(act);
  side.appendChild(el("p", "pv-note", "Screens shift color. Treat this as a direction, then confirm with a real sample on the wall in your own light."));
  grid.appendChild(left); grid.appendChild(side); root.appendChild(grid);

  var ctx = canvas.getContext("2d", { willReadFrequently: true });
  var W = 0, H = 0, orig = null, out = null, mask = null, alpha = null, undo = [];
  var target = [95, 124, 140], targetHex = "#5f7c8c", targetName = "Slate blue";
  var mode = "fill", live = false, stream = null, raf = 0, seedX = .5, seedY = .5, painting = false, comparing = false, lastPt = null;

  /* Size the canvas on screen to fit the column and about two thirds of the window height. */
  function fit() {
    var cw = canvas.width, ch = canvas.height, aw = stage.clientWidth || 320, ah = Math.max(240, Math.round(window.innerHeight * .64));
    var k = Math.min(aw / cw, ah / ch);
    canvas.style.width = Math.round(cw * k) + "px"; canvas.style.height = Math.round(ch * k) + "px";
    if (live) { placeCross(); }
  }
  function hex2rgb(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function say(t) { hint.textContent = t; }

  function setColor(hex, name) {
    target = hex2rgb(hex); targetHex = hex; targetName = name;
    chip.style.background = hex; curName.textContent = name;
    swatches.forEach(function (s) { s[0].setAttribute("aria-pressed", s[1] === hex ? "true" : "false"); });
    if (!live && orig) { render(); }
  }
  function setMode(m) {
    mode = m;
    bFill.setAttribute("aria-pressed", m === "fill" ? "true" : "false");
    bBrush.setAttribute("aria-pressed", m === "brush" ? "true" : "false");
    bErase.setAttribute("aria-pressed", m === "erase" ? "true" : "false");
    say(m === "fill" ? "Tap a wall to paint it. Tap more spots to add to it." : m === "brush" ? "Drag to paint spots the tap missed." : "Drag to wipe paint off trim, windows or furniture.");
  }

  /* Region grow from a seed. Stops at edges (neighbor step) and when color drifts too far from the seed. */
  function grow(data, w, h, sx, sy, t, into) {
    var n = w * h, seen = new Uint8Array(n), stack = new Int32Array(n), sp = 0, count = 0;
    var r0 = 0, g0 = 0, b0 = 0, c = 0, x, y, i;
    for (y = Math.max(0, sy - 2); y <= Math.min(h - 1, sy + 2); y++) {
      for (x = Math.max(0, sx - 2); x <= Math.min(w - 1, sx + 2); x++) { i = (y * w + x) * 4; r0 += data[i]; g0 += data[i + 1]; b0 += data[i + 2]; c++; }
    }
    r0 /= c; g0 /= c; b0 /= c;
    var y0 = .299 * r0 + .587 * g0 + .114 * b0, cb0 = b0 - y0, cr0 = r0 - y0;
    var tC = t * 1.0 + 4, tY = t * 4.2 + 30, tE = t * 1.05 + 6;
    var p0 = sy * w + sx; stack[sp++] = p0; seen[p0] = 1;
    while (sp) {
      var p = stack[--sp]; into[p] = 255; count++;
            var px = p % w, py = (p - px) / w;
      for (var k = 0; k < 4; k++) {
        var q, bk, fw;
        if (k === 0) { if (px === 0) { continue; } q = p - 1; bk = px < w - 1 ? p + 1 : p; fw = px > 1 ? q - 1 : q; }
        else if (k === 1) { if (px === w - 1) { continue; } q = p + 1; bk = px > 0 ? p - 1 : p; fw = px < w - 2 ? q + 1 : q; }
        else if (k === 2) { if (py === 0) { continue; } q = p - w; bk = py < h - 1 ? p + w : p; fw = py > 1 ? q - w : q; }
        else { if (py === h - 1) { continue; } q = p + w; bk = py > 0 ? p - w : p; fw = py < h - 2 ? q + w : q; }
        if (seen[q]) { continue; }
        var qi = q * 4, r = data[qi], g = data[qi + 1], b = data[qi + 2];
        /* Edge test across a 4-pixel span, so soft photo edges still stop the paint. */
        var bi = bk * 4, fi = fw * 4;
        var dl = Math.abs(data[fi] - data[bi]) + Math.abs(data[fi + 1] - data[bi + 1]) + Math.abs(data[fi + 2] - data[bi + 2]);
        if (dl > tE) { continue; }
        seen[q] = 1;
        var yy = .299 * r + .587 * g + .114 * b;
        if (Math.abs(yy - y0) > tY) { continue; }
        var dcb = (b - yy) - cb0, dcr = (r - yy) - cr0;
        if (dcb * dcb + dcr * dcr > tC * tC) { continue; }
        stack[sp++] = q;
      }
    }
    return count;
  }

  function blur(src, w, h, dst, tmp) {
    var x, y, i;
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++) {
        i = y * w + x;
        tmp[i] = (src[i] * 2 + src[x > 0 ? i - 1 : i] + src[x < w - 1 ? i + 1 : i] + src[x > 1 ? i - 2 : i] + src[x < w - 2 ? i + 2 : i]) / 6;
      }
    }
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++) {
        i = y * w + x;
        dst[i] = (tmp[i] * 2 + tmp[y > 0 ? i - w : i] + tmp[y < h - 1 ? i + w : i] + tmp[y > 1 ? i - 2 * w : i] + tmp[y < h - 2 ? i + 2 * w : i]) / 6;
      }
    }
  }

  /* Recolor: keep each pixel's light and shadow relative to the wall's average brightness. */
  function paint(src, dst, m, a, n) {
    var sum = 0, cnt = 0, i, j;
    for (i = 0; i < n; i++) { if (m[i]) { j = i * 4; sum += .299 * src[j] + .587 * src[j + 1] + .114 * src[j + 2]; cnt++; } }
    var ref = cnt ? Math.max(40, sum / cnt) : 128, tr = target[0], tg = target[1], tb = target[2];
    for (i = 0; i < n; i++) {
      j = i * 4;
      var al = a[i] / 255;
      if (al < .02) { dst[j] = src[j]; dst[j + 1] = src[j + 1]; dst[j + 2] = src[j + 2]; dst[j + 3] = 255; continue; }
      var yv = .299 * src[j] + .587 * src[j + 1] + .114 * src[j + 2], ratio = yv / ref, r, g, b;
      if (ratio <= 1) { var s = .25 + .75 * ratio; r = tr * s; g = tg * s; b = tb * s; }
      else { var hl = Math.min(1, (ratio - 1) * .7); r = tr + (255 - tr) * hl; g = tg + (255 - tg) * hl; b = tb + (255 - tb) * hl; }
      al *= .94;
      dst[j] = src[j] + (r - src[j]) * al; dst[j + 1] = src[j + 1] + (g - src[j + 1]) * al; dst[j + 2] = src[j + 2] + (b - src[j + 2]) * al; dst[j + 3] = 255;
    }
    return cnt;
  }

  var tmpF = null, alF = null;
  function render() {
    if (!orig) { return; }
    var n = W * H;
    if (!tmpF || tmpF.length !== n) { tmpF = new Float32Array(n); alF = new Float32Array(n); }
    blur(mask, W, H, alF, tmpF);
    var cnt = paint(orig.data, out.data, mask, alF, n);
    ctx.putImageData(comparing ? orig : out, 0, 0);
    bSave.disabled = bSend.disabled = !cnt;
    bUndo.disabled = !undo.length;
  }

  function pushUndo() { undo.push(new Uint8Array(mask)); if (undo.length > 12) { undo.shift(); } }

  function loadImage(src, revoke) {
    var img = new Image();
    img.onload = function () {
      stopLive();
      var s = Math.min(1, MAXPX / Math.max(img.naturalWidth, img.naturalHeight));
      W = Math.max(2, Math.round(img.naturalWidth * s)); H = Math.max(2, Math.round(img.naturalHeight * s));
      canvas.width = W; canvas.height = H;
      fit(); ctx.drawImage(img, 0, 0, W, H);
      if (revoke) { URL.revokeObjectURL(src); }
      adopt();
    };
    img.onerror = function () { if (revoke) { URL.revokeObjectURL(src); } say("That file would not open as a picture. Try a JPG or PNG photo."); };
    img.src = src;
  }
  function adopt() {
    orig = ctx.getImageData(0, 0, W, H); out = ctx.createImageData(W, H);
    mask = new Uint8Array(W * H); undo = [];
    start.hidden = true; bar.hidden = false; liveTag.hidden = true; cross.hidden = true;
    bFreeze.hidden = true; [bFill, bBrush, bErase, bUndo, bCmp, bClear].forEach(function (b) { b.hidden = false; });
    setMode("fill"); render();
    canvas.setAttribute("aria-label", "Your photo. Tap a wall to preview " + targetName + " on it.");
  }

  function pt(e) {
    var r = canvas.getBoundingClientRect();
    return [Math.max(0, Math.min(W - 1, Math.round((e.clientX - r.left) / r.width * W))), Math.max(0, Math.min(H - 1, Math.round((e.clientY - r.top) / r.height * H)))];
  }
  function dab(x, y, v) {
    var rad = Math.max(6, Math.round(Math.max(W, H) / 46)), r2 = rad * rad;
    for (var dy = -rad; dy <= rad; dy++) {
      var yy = y + dy; if (yy < 0 || yy >= H) { continue; }
      for (var dx = -rad; dx <= rad; dx++) {
        var xx = x + dx; if (xx < 0 || xx >= W) { continue; }
        if (dx * dx + dy * dy <= r2) { mask[yy * W + xx] = v; }
      }
    }
  }
  function stroke(a, b, v) {
    var d = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), steps = Math.max(1, Math.ceil(d / 4));
    for (var i = 0; i <= steps; i++) { dab(Math.round(a[0] + (b[0] - a[0]) * i / steps), Math.round(a[1] + (b[1] - a[1]) * i / steps), v); }
  }

  canvas.addEventListener("pointerdown", function (e) {
    if (live) {
      var r = canvas.getBoundingClientRect();
      seedX = (e.clientX - r.left) / r.width; seedY = (e.clientY - r.top) / r.height; placeCross(); return;
    }
    if (!orig) { return; }
    e.preventDefault();
    var p = pt(e);
    if (mode === "fill") {
      pushUndo();
      var got = grow(orig.data, W, H, p[0], p[1], +tol.value, mask);
      render();
      say(got < W * H * .004 ? "That only caught a small patch. Slide \u201cHow far the paint spreads\u201d to the right and tap again, or use the brush." : got > W * H * .8 ? "That spread past the wall. Tap Undo, slide the spread to the left, and tap again." : "Painted. Tap another wall to add it. If the ceiling or trim picked up color, wipe it off with the eraser.");
    } else {
      pushUndo(); painting = true; lastPt = p; dab(p[0], p[1], mode === "brush" ? 255 : 0); render();
      try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
    }
  });
  canvas.addEventListener("pointermove", function (e) {
    if (!painting) { return; }
    e.preventDefault();
    var p = pt(e); stroke(lastPt, p, mode === "brush" ? 255 : 0); lastPt = p; render();
  });
  function endStroke() { painting = false; }
  canvas.addEventListener("pointerup", endStroke); canvas.addEventListener("pointercancel", endStroke);

  bFill.addEventListener("click", function () { setMode("fill"); });
  bBrush.addEventListener("click", function () { setMode("brush"); });
  bErase.addEventListener("click", function () { setMode("erase"); });
  bUndo.addEventListener("click", function () { if (undo.length) { mask = undo.pop(); render(); } });
  bClear.addEventListener("click", function () { if (!orig) { return; } pushUndo(); mask = new Uint8Array(W * H); render(); say("Cleared. Tap a wall to paint it."); });
  function cmp(on) { if (live || !orig) { return; } comparing = on; render(); }
  bCmp.addEventListener("pointerdown", function () { cmp(true); });
  ["pointerup", "pointerleave", "pointercancel", "blur"].forEach(function (ev) { bCmp.addEventListener(ev, function () { cmp(false); }); });
  bCmp.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") { cmp(true); } });
  bCmp.addEventListener("keyup", function () { cmp(false); });
  bNew.addEventListener("click", function () { stopLive(); orig = null; start.hidden = false; bar.hidden = true; bSave.disabled = bSend.disabled = true; say("Nothing is uploaded. Your photo stays on your device."); });
  bPhoto.addEventListener("click", function () { file.click(); });
  bDemo.addEventListener("click", function () { loadImage(DEMO, false); });
  file.addEventListener("change", function () { var f = file.files && file.files[0]; if (f) { loadImage(URL.createObjectURL(f), true); } file.value = ""; });
  tol.addEventListener("change", function () { if (!live && orig) { say("Spread set. Tap the wall again to repaint with the new setting."); } });

  /* Live camera: paints whatever surface sits under the ring, frame by frame. */
  function placeCross() { cross.style.left = (canvas.offsetLeft + seedX * canvas.offsetWidth) + "px"; cross.style.top = (canvas.offsetTop + seedY * canvas.offsetHeight) + "px"; }
  function stopLive() {
    live = false; if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
    video.srcObject = null; liveTag.hidden = true; cross.hidden = true;
  }
  var lm = null, la = null, lt = null, lout = null, lastT = 0;
  function frame(ts) {
    if (!live) { return; }
    raf = requestAnimationFrame(frame);
    if (ts - lastT < 55 || video.readyState < 2 || !video.videoWidth) { return; }
    lastT = ts;
    var s = Math.min(1, LIVEPX / Math.max(video.videoWidth, video.videoHeight));
    var w = Math.max(2, Math.round(video.videoWidth * s)), h = Math.max(2, Math.round(video.videoHeight * s));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; W = w; H = h; lm = null; fit(); }
    ctx.drawImage(video, 0, 0, w, h);
    var img = ctx.getImageData(0, 0, w, h), n = w * h;
    if (!lm || lm.length !== n) { lm = new Uint8Array(n); la = new Float32Array(n); lt = new Float32Array(n); lout = ctx.createImageData(w, h); } else { lm.fill(0); }
    grow(img.data, w, h, Math.min(w - 1, Math.max(0, Math.round(seedX * w))), Math.min(h - 1, Math.max(0, Math.round(seedY * h))), +tol.value, lm);
    blur(lm, w, h, la, lt);
    paint(img.data, lout.data, lm, la, n);
    ctx.putImageData(lout, 0, 0);
  }
  bLive.addEventListener("click", function () {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { say("This browser does not offer a live camera to web pages. Use a photo instead, it gives a cleaner result anyway."); return; }
    say("Asking for the camera\u2026");
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 } }, audio: false }).then(function (s) {
      stream = s; video.srcObject = s; orig = null; live = true; seedX = .5; seedY = .5;
      start.hidden = true; bar.hidden = false; liveTag.hidden = false; cross.hidden = false;
      [bFill, bBrush, bErase, bUndo, bCmp, bClear].forEach(function (b) { b.hidden = true; }); bFreeze.hidden = false;
      bSave.disabled = bSend.disabled = true;
      canvas.setAttribute("aria-label", "Live camera preview with paint color applied to the surface under the ring.");
      say("Point the ring at a wall. Tap anywhere to move the ring. When it looks right, tap \u201cFreeze this view\u201d to clean it up and send it.");
      return video.play();
    }).then(function () { if (live) { placeCross(); raf = requestAnimationFrame(frame); } }).catch(function () {
      stopLive(); say("The camera was not available or was not allowed. Use \u201cTake or choose a photo\u201d instead.");
    });
  });
  bFreeze.addEventListener("click", function () {
    if (!live || !video.videoWidth) { return; }
    var s = Math.min(1, MAXPX / Math.max(video.videoWidth, video.videoHeight));
    W = Math.round(video.videoWidth * s); H = Math.round(video.videoHeight * s);
    var sx = seedX, sy = seedY;
    canvas.width = W; canvas.height = H; fit(); ctx.drawImage(video, 0, 0, W, H);
    stopLive(); adopt();
    grow(orig.data, W, H, Math.round(sx * (W - 1)), Math.round(sy * (H - 1)), +tol.value, mask); render();
    say("Frozen. Tap more walls to add them, or use the eraser to clean up edges.");
  });
  window.addEventListener("pagehide", stopLive);
  document.addEventListener("visibilitychange", function () { if (document.hidden && live) { stopLive(); start.hidden = false; bar.hidden = true; } });
  window.addEventListener("resize", fit);

  /* Side-by-side before/after picture for saving or sending. */
  function compose(cb) {
    var c = document.createElement("canvas"), g = 8, band = 54, sw = W, sh = H, sc = Math.min(1, 800 / W);
    sw = Math.round(W * sc); sh = Math.round(H * sc);
    var wide = sw >= sh * 1.15;
    c.width = wide ? sw : sw * 2 + g; c.height = (wide ? sh * 2 + g : sh) + band;
    var x = c.getContext("2d"), t1 = document.createElement("canvas"); t1.width = W; t1.height = H;
    x.fillStyle = "#ffffff"; x.fillRect(0, 0, c.width, c.height);
    t1.getContext("2d").putImageData(orig, 0, 0); x.drawImage(t1, 0, 0, sw, sh);
    t1.getContext("2d").putImageData(out, 0, 0); x.drawImage(t1, wide ? 0 : sw + g, wide ? sh + g : 0, sw, sh);
    x.fillStyle = targetHex; x.fillRect(12, c.height - band + 10, 34, 34); x.strokeStyle = "#14161d"; x.lineWidth = 1; x.strokeRect(12, c.height - band + 10, 34, 34);
    x.fillStyle = "#14161d"; x.font = "700 17px system-ui,-apple-system,Segoe UI,sans-serif"; x.textBaseline = "middle";
    x.fillText(targetName + (BRAND ? "  |  " + BRAND + " preview" : "  |  preview"), 56, c.height - band / 2);
    c.toBlob(function (b) { cb(b); }, "image/jpeg", .86);
  }
  bSave.addEventListener("click", function () {
    compose(function (b) {
      if (!b) { return; }
      var a = document.createElement("a"), u = URL.createObjectURL(b);
      a.href = u; a.download = "paint-preview.jpg"; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
      say("Saved to your downloads as paint-preview.jpg.");
    });
  });
  bSend.addEventListener("click", function () {
    var form = FORM ? document.querySelector(FORM) : null;
    if (!form) { say("Save the picture, then attach it to an estimate request or text it to us."); return; }
    compose(function (b) {
      var note = "Paint preview color: " + targetName + " (" + targetHex.toUpperCase() + ").", attached = false;
      var fi = form.querySelector("input[type=file]");
      if (b && fi && typeof DataTransfer !== "undefined") {
        try { var dt = new DataTransfer(); dt.items.add(new File([b], "paint-preview.jpg", { type: "image/jpeg" })); fi.files = dt.files; attached = fi.files.length === 1; fi.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) { attached = false; }
      }
      var ta = form.querySelector("textarea");
      if (ta) { ta.value = (ta.value.replace(/\s*Paint preview color:[^\n]*\.?/g, "").trim() + (ta.value.trim() ? "\n" : "") + note + (attached ? " Before and after picture attached." : "")).trim(); }
      form.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      var first = form.querySelector("input:not([type=hidden]):not([tabindex='-1'])"); if (first) { setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 500); }
      say(attached ? "Your before and after picture is attached to the estimate form below. Add your name and phone and send it." : "Your color is noted in the estimate form below. Save the picture and add it to the photo field.");
    });
  });

  setColor(targetHex, targetName);
  fit();
  window.PaintPreview = { load: loadImage };
})();
