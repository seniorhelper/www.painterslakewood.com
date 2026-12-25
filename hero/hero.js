/* Hero: brush a new color onto the front door.
   One rendered entry, lit three separate ways (open sky, low sun, porch lamp) and once more for the door
   alone, so any door color can be put into the real light of the scene while leaf shadows move over it. */
(function () {
  "use strict";
  var hero = document.querySelector(".dr"), cv = hero && hero.querySelector("canvas"); if (!cv) { return; }
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var sw = Array.prototype.slice.call(hero.querySelectorAll(".dr-s button")), cta = hero.querySelector("[data-cta]"), say = hero.querySelector("[data-say]"), nmEl = hero.querySelector("[data-name]");
  var gl = cv.getContext("webgl", { alpha: false, antialias: false }); if (!gl) { return; }
  var DB = cv.getAttribute("data-door").split(",").map(Number); /* door box in picture units: left, top, width, height */
  var VS = "attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}";
  var FS = [
  "precision highp float;varying vec2 v;uniform sampler2D tS,tU,tL,tD,tG,tP,tB;uniform vec4 uMap,uDB,uB;uniform vec3 uC,uO;uniform float uT,uLamp,uWet,uFill,uAng,uSun;",
  "float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
  "float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}",
  "vec3 lin(vec3 c){return pow(c,vec3(2.2))*2.;}",
  "vec3 tone(vec3 x){return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));}",
  /* two layers of leaf shadow, one sharper and closer, drifting a little apart in the breeze */
  "float leaf(vec2 u){vec2 w=vec2(sin(uT*.62)+.5*sin(uT*1.37+1.),.6*cos(uT*.53)+.4*sin(uT*1.1))*.010;",
  " vec2 p=vec2(u.x*1.7778,u.y);float a=texture2D(tG,p*.92+w+vec2(.13,.07)).r,b=texture2D(tG,p.yx*.61-w*1.9+vec2(.52,.31)).r;",
  " float s=min(a*1.15,1.)*mix(.55,1.,b);return mix(.30,1.,smoothstep(.12,.82,s));}",
  "float br(vec2 q){return ns(vec2(q.x*210.+2.*ns(q*vec2(6.,2.)),q.y*3.2))*.6+ns(vec2(q.x*460.,q.y*4.))*.4;}",
  "void main(){vec2 u=vec2(uMap.x+v.x*uMap.z,uMap.y+(1.-v.y)*uMap.w);",
  " vec3 S=lin(texture2D(tS,u).rgb),U=lin(texture2D(tU,u).rgb),L=lin(texture2D(tL,u).rgb);float g=leaf(u)*uSun;",
  " vec3 col=S+U*g+L*uLamp;",
  " vec2 q=(u-uDB.xy)/uDB.zw;",
  " if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float px=clamp(q.x,.004,.996)/3.;",
  "  vec3 E=vec3(texture2D(tD,vec2(px,q.y)).r,texture2D(tD,vec2(px+.33333,q.y)).r,texture2D(tD,vec2(px+.66667,q.y)).r);E=pow(E,vec3(2.2))*vec3(2.);",
  "  float b=br(q),bx=(br(q+vec2(.0022,0.))-b)*3.;float m=texture2D(tP,q).r;m=max(m,uFill*1.3-.15*ns(q*vec2(40.,6.)));",
  "  float a=smoothstep(.40,.58,m+(b-.5)*.42);vec3 c=mix(uO,uC,a);float w=a*uWet;",
  "  vec3 irr=vec3(.92,.98,1.12)*E.x+vec3(1.34,.96,.58)*E.y*g+vec3(1.42,.94,.46)*E.z*uLamp;",
  "  float edge=4.*a*(1.-a);vec3 d=irr*c/.8*(1.+w*(bx*.20+(b-.5)*.10)-edge*.22*uWet);",
  "  float sp=pow(clamp(.50+bx*.7,0.,1.),5.);d+=w*(irr*.09*sp+vec3(.75,.85,1.)*E.x*.07*(1.-q.y*.5));",
  "  col+=d;}",
  /* the brush */
  " if(uB.z>0.){vec2 z=(u-uB.xy)*vec2(1.7778,1.);float cs=cos(uAng),sn=sin(uAng);z=vec2(cs*z.x+sn*z.y,-sn*z.x+cs*z.y)/uB.z;vec2 t=vec2(z.x+.5,z.y+.03);",
  "  vec2 sh=t+vec2(-.055,-.035);if(sh.x>0.&&sh.x<1.&&sh.y>0.&&sh.y<1.)col*=1.-.42*texture2D(tB,sh,2.5).a*uB.w;",
  "  if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){vec4 k=texture2D(tB,t);vec3 kc=lin(k.rgb/max(k.a,.01));float l=dot(kc,vec3(.33));float pt=1.-smoothstep(.10,.155,t.y+.03*ns(vec2(t.x*60.,1.)));",
  "   kc=mix(kc,uC*(l*2.6+.10)+vec3(.05)*l,pt);kc*=.72+.5*g;col=mix(col,kc,smoothstep(.06,1.,k.a)*uB.w);}}",
  " vec2 e=v-.5;col*=1.-.28*dot(e,e);gl_FragColor=vec4(tone(col*1.06),1.);}"].join("\n");

  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { throw new Error(gl.getShaderInfoLog(o) || "shader"); } return o; }
  var U = {}, texP;
  function mk(i, im, fmt, rep) { gl.activeTexture(gl.TEXTURE0 + i); var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, fmt === gl.RGBA); var w = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); gl.texImage2D(gl.TEXTURE_2D, 0, fmt, fmt, gl.UNSIGNED_BYTE, im);
    if (rep || fmt === gl.RGBA) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } else { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); } return t; }
  function setup() {
    var P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var a = gl.getAttribLocation(P, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    ["tS", "tU", "tL", "tD", "tG", "tB", "tP", "uMap", "uDB", "uB", "uC", "uO", "uT", "uLamp", "uWet", "uFill", "uAng", "uSun"].forEach(function (k) { U[k] = gl.getUniformLocation(P, k); });
  }
  /* wet paint already laid on the door, in door space */
  var pc = document.createElement("canvas"), pg = pc.getContext("2d"), PW = 160, PH = 326, dirty = true, seenCells = {}, cells = 0; pc.width = PW; pc.height = PH;
  function wipe() { pg.globalCompositeOperation = "source-over"; pg.fillStyle = "#000"; pg.fillRect(0, 0, PW, PH); dirty = true; seenCells = {}; cells = 0; }
  var hair = []; (function () { for (var i = 0; i < 21; i++) { hair.push([(i - 10) / 10, 0.35 + 0.65 * Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453 % 1)]); } })();
  function lay(x0, y0, x1, y1, half) {
    pg.globalCompositeOperation = "lighten"; pg.lineCap = "round"; var W = half * PW;
    hair.forEach(function (h) { var k = Math.round(255 * h[1] * (1 - 0.45 * Math.pow(Math.abs(h[0]), 4))); pg.strokeStyle = "rgb(" + k + "," + k + "," + k + ")"; pg.lineWidth = W / 9; pg.beginPath(); pg.moveTo(x0 * PW + h[0] * W, y0 * PH); pg.lineTo(x1 * PW + h[0] * W, y1 * PH - Math.abs(h[0]) * 3); pg.stroke(); });
    dirty = true; var n = 8, i; for (i = 0; i <= n; i++) { var x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n, d; for (d = -1; d <= 1; d += 0.5) { var cx = Math.floor((x + d * half) * 10), cy = Math.floor(y * 16); if (cx >= 0 && cx < 10 && cy >= 0 && cy < 16 && !seenCells[cx + "," + cy]) { seenCells[cx + "," + cy] = 1; cells++; } } }
  }
  var map = [0, 0, 1, 1], AR = 16 / 9;
  function size() {
    var w = cv.clientWidth, h = cv.clientHeight, s = Math.min(1.75, window.devicePixelRatio || 1, 1700 / w); cv.width = Math.round(w * s); cv.height = Math.round(h * s); gl.viewport(0, 0, cv.width, cv.height);
    var cs = getComputedStyle(cv), g = function (k, d) { var x = parseFloat(cs.getPropertyValue(k)); return isNaN(x) ? d : x; }, z = g("--z", 1), a = w / h, uw, uh; if (a > AR) { uw = 1; uh = AR / a; } else { uh = 1; uw = a / AR; } uw /= z; uh /= z;
    map = [Math.max(0, Math.min(1 - uw, g("--fx", 0.5) - uw * g("--ax", 0.5))), Math.max(0, Math.min(1 - uh, g("--fy", 0.5) - uh / 2)), uw, uh];
  }
  function hex(h) { return [1, 3, 5].map(function (i) { return Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2); }); }
  var TIRED = hex("#b9ae9c"), old = TIRED, now, sel = 0, fill = 0, wet = 0, touched = false;
  var st = "wait", t0 = 0, born = 0, last = 0, raf = 0, seen = true, ready = false, sleepAt = 0;
  var B = { x: 0.9, y: 1.4, a: 0.25, on: 0 }, drag = null, pt = 0;
  var COL = 5, HALF = 0.125, STROKE = 0.36;
  function pathAt(t) { /* up and down the door, five passes */
    var i = Math.min(COL - 1, Math.floor(t / STROKE)), f = Math.min(1, t / STROKE - i), e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2, down = i % 2 === 0; e = 0.35 * f + 0.65 * e;
    return { x: 0.10 + i * 0.20 + 0.012 * Math.sin(f * 5 + i), y: down ? -0.02 + 1.04 * e : 1.02 - 1.04 * e, i: i, f: f }; }
  var PRE = 0.62; /* the still first frame shows the job already started */
  function advance(t) { var p = pathAt(pt), q; while (pt < t) { q = p; pt = Math.min(t, pt + 0.02); p = pathAt(pt); if (q.i !== p.i) { lay(q.x, q.y, q.x, q.i % 2 ? -0.02 : 1.02, HALF); } else { lay(q.x, q.y, p.x, p.y, HALF); } } B.x = p.x; B.y = p.y; return p; }
  function setNames(quiet) {
    var b = sw[sel], n = b.getAttribute("data-n"); sw.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    if (quiet) { return; }
    if (cta) { cta.textContent = (/^[AEIOU]/.test(n) ? "Price an " : "Price a ") + n + " door"; } if (nmEl) { nmEl.textContent = n; } if (say) { say.textContent = "The door is now " + n + "."; }
  }
  function begin(i, mode) { if (fill > 0.02 || cells > 60) { old = now; } sel = i; now = hex(sw[i].getAttribute("data-c")); fill = 0; wet = 1; wipe(); st = mode; pt = 0; t0 = performance.now(); setNames(); }
  function draw(ts) {
    gl.uniform4fv(U.uMap, map); gl.uniform4fv(U.uDB, DB); gl.uniform3fv(U.uC, now); gl.uniform3fv(U.uO, old); gl.uniform1f(U.uT, ts / 1000);
    var a = (ts - born) / 1000, l = calm ? 1 : a < 0.7 ? 0 : a < 0.78 ? 0.6 : a < 0.9 ? 0.15 : Math.min(1, 0.55 + (a - 0.9) * 0.7); gl.uniform1f(U.uLamp, l); gl.uniform1f(U.uSun, 1); gl.uniform1f(U.uWet, wet); gl.uniform1f(U.uFill, fill);
    gl.uniform4f(U.uB, DB[0] + B.x * DB[2], DB[1] + B.y * DB[3], B.on > 0.01 ? 0.30 : 0, Math.min(1, B.on)); gl.uniform1f(U.uAng, B.a);
    if (dirty) { gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, texP); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, pc); dirty = false; }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(ts) {
    raf = 0; if (!seen || document.hidden || !ready) { return; } var dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts;
    if (st === "wait" && ts - born > 250) { st = "auto"; t0 = ts - PRE * 1000; }
    if (st === "auto") {
      var t = Math.min(COL * STROKE, (ts - t0) / 1000), p = advance(t);
      B.on = Math.min(1, B.on + dt * 9); B.a += ((p.i % 2 ? 0.10 : -0.06) - B.a) * Math.min(1, dt * 10);
      if (t >= COL * STROKE) { st = "done"; t0 = ts; }
    } else if (st === "hand") {
      B.on = Math.min(1, B.on + dt * 9); B.a += (0.06 - B.a) * Math.min(1, dt * 8); if (cells > 118) { st = "done"; t0 = ts; drag = null; }
    } else if (st === "done") {
      fill = Math.min(1, fill + dt * 2.6); if (!drag) { B.on = Math.max(0, B.on - dt * 2.4); B.x += dt * 0.5; B.y += dt * 0.35; B.a += dt * 0.5; }
      wet = Math.max(0.16, wet - dt * 0.22);
    }
    draw(ts); if (ts < sleepAt || st === "auto" || drag) { go(); }
  }
  function go() { if (!raf && ready && !calm) { raf = requestAnimationFrame(frame); } }
  function wake(ms) { sleepAt = Math.max(sleepAt, performance.now() + (ms || 16000)); go(); }
  function pick(i) { touched = true; if (!ready) { sel = i; setNames(); return; } if (calm) { old = now = hex(sw[i].getAttribute("data-c")); sel = i; fill = 1; setNames(); draw(0); return; } begin(i, "auto"); wake(); }
  sw.forEach(function (b, i) { b.addEventListener("click", function () { pick(i); }); });
  function at(e) { var r = cv.getBoundingClientRect(), u = map[0] + (e.clientX - r.left) / r.width * map[2], w = map[1] + (e.clientY - r.top) / r.height * map[3]; return [(u - DB[0]) / DB[2], (w - DB[1]) / DB[3]]; }
  function onDoor(p) { return p[0] > -0.06 && p[0] < 1.06 && p[1] > -0.03 && p[1] < 1.03; }
  var down = null;
  cv.addEventListener("pointerdown", function (e) { var p = at(e); if (!ready || !onDoor(p)) { return; } down = { p: p, x: e.clientX, y: e.clientY, moved: false }; });
  addEventListener("pointermove", function (e) {
    if (!ready || calm) { return; } if (!down) { if (e.target === cv && e.pointerType === "mouse") { cv.style.cursor = onDoor(at(e)) ? "grab" : ""; } return; }
    if (!down.moved && Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y) < 5) { return; }
    var p = at(e); if (!down.moved) { down.moved = true; touched = true; try { cv.setPointerCapture(e.pointerId); } catch (z) { /* fine */ } if (st !== "hand") { begin((sel + 1) % sw.length, "hand"); } drag = down.p; B.x = down.p[0]; B.y = down.p[1]; }
    if (drag && st === "hand") { lay(drag[0], drag[1], p[0], p[1], HALF); } drag = p; B.x = p[0]; B.y = p[1]; wake();
  });
  function up(e) { if (down && !down.moved && e.type === "pointerup") { pick((sel + 1) % sw.length); } else if (down && st === "hand") { if (cells > 24) { st = "done"; t0 = performance.now(); } } down = null; drag = null; wake(); }
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
  /* carry the color into the estimate form */
  function carry() {
    var f = document.getElementById("l-msg"), s = document.getElementById("l-work"), n = sw[sel].getAttribute("data-n"); if (!f || !touched) { return; }
    var line = "Front door color I like: " + n + ". ", re = /^Front door color I like: [^.]+\. /; f.value = re.test(f.value) ? f.value.replace(re, line) : line + f.value; if (s) { s.value = "Exterior or stucco"; }
  }
  if (cta) { cta.addEventListener("click", function () { touched = true; carry(); }); }
  cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); ready = false; cv.classList.remove("on"); });
  function start(ims) {
    try { setup(); } catch (e) { if (window.console) { console.warn(e.message); } return; }
    var f = [gl.RGB, gl.RGB, gl.RGB, gl.RGB, gl.RGB, gl.RGBA]; ims.forEach(function (im, i) { mk(i, im, f[i], i === 4); }); wipe(); texP = mk(6, pc, gl.RGB); ["tS", "tU", "tL", "tD", "tG", "tB", "tP"].forEach(function (k, i) { gl.uniform1i(U[k], i); });
    size(); now = hex(sw[0].getAttribute("data-c")); ready = true; born = last = performance.now(); wet = 1;
    if (calm) { old = now; fill = 1; wet = 0.16; draw(0); cv.classList.add("on"); setNames(true); return; }
    advance(PRE); B.on = 1; B.a = 0.1; draw(born); cv.classList.add("on"); setNames(true); wake(22000);
  }
  var src = cv.getAttribute("data-t").split(" "), got = [], left = src.length;
  src.forEach(function (s, i) { var im = new Image(); im.decoding = "async"; im.onload = function () { got[i] = im; if (!--left) { start(got); } }; im.src = s; });
  if ("IntersectionObserver" in window) { new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) { wake(); } }, { threshold: 0.02 }).observe(cv); }
  document.addEventListener("visibilitychange", function () { wake(6000); });
  addEventListener("resize", function () { if (ready) { size(); if (calm) { draw(0); } else { wake(3000); } } });
})();

/* Phones: keep the chat character off the hero buttons until the visitor scrolls past them */
(function () {
  "use strict";
  var s = document.querySelector("section.dr"); if (!s || !("IntersectionObserver" in window)) { return; }
  new IntersectionObserver(function (e) { document.documentElement.classList.toggle("dr-on", e[e.length - 1].isIntersecting); }, { rootMargin: "0px 0px -35% 0px" }).observe(s);
})();
