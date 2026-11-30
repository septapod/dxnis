/* Experiments showcase behavior.
   - Theme toggle (shares the site's theme-preference key).
   - Frames come alive: hover or focus on a laptop, scrolled into view on a phone.
   - Pointer light, parallax drift, a cursor chip, and a live dot grid in the hero.
   - Entrances as things scroll in. Everything settles to still frames under reduced motion. */
(function () {
  "use strict";
  var html = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* ---------- theme ---------- */
  var themeBtn = document.querySelector(".xp-theme");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = (html.getAttribute("data-theme") || "dark") === "dark" ? "light" : "dark";
      html.setAttribute("data-theme", next);
      try { localStorage.setItem("theme-preference", next); } catch (e) {}
      if (field) field.recolor();
    });
  }

  /* ---------- frames ---------- */
  function Frame(el, host) {
    this.el = el;
    this.host = host || el; // the element that gets .is-live (the card, or the frame itself)
    this.video = el.querySelector(".xp-video");
    this.layers = [el.querySelector(".xp-poster"), this.video];
    this.bar = el.querySelector(".xp-progress");
    this.live = false;
    this.tx = 0; this.ty = 0; this.x = 0; this.y = 0; this.zoom = 1; this.tzoom = 1;
    this.raf = 0;
    this.offTimer = 0;
  }
  Frame.prototype.on = function () {
    if (this.live) return;
    this.live = true;
    clearTimeout(this.offTimer);
    this.host.classList.add("is-live");
    this.tzoom = 1.045;
    this.kick();
    if (reduced.matches || !this.video) return;
    var v = this.video, self = this;
    if (v.preload !== "auto") { v.preload = "auto"; v.load(); }
    var p = v.play();
    if (p && p.then) p.then(function () { if (self.live) self.el.classList.add("is-playing"); }).catch(function () {});
    else this.el.classList.add("is-playing");
  };
  Frame.prototype.off = function () {
    if (!this.live) return;
    this.live = false;
    this.host.classList.remove("is-live");
    this.el.classList.remove("is-playing");
    this.tx = 0; this.ty = 0; this.tzoom = 1;
    this.kick();
    var v = this.video, self = this;
    this.offTimer = setTimeout(function () {
      if (self.live || !v) return;
      v.pause();
      try { v.currentTime = 0; } catch (e) {}
      if (self.bar) self.bar.style.transform = "scaleX(0)";
    }, 380);
  };
  Frame.prototype.point = function (e) {
    var r = this.el.getBoundingClientRect();
    var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    this.el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
    this.el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
    if (!reduced.matches) { this.tx = (0.5 - px) * 18; this.ty = (0.5 - py) * 12; this.kick(); }
  };
  Frame.prototype.kick = function () {
    if (this.raf) return;
    var self = this;
    function step() {
      self.x += (self.tx - self.x) * 0.12;
      self.y += (self.ty - self.y) * 0.12;
      self.zoom += (self.tzoom - self.zoom) * 0.12;
      var t = "translate3d(" + self.x.toFixed(2) + "px," + self.y.toFixed(2) + "px,0) scale(" + self.zoom.toFixed(4) + ")";
      for (var i = 0; i < self.layers.length; i++) if (self.layers[i]) self.layers[i].style.transform = t;
      var v = self.video;
      if (self.bar && v && v.duration && self.live) self.bar.style.transform = "scaleX(" + (v.currentTime / v.duration).toFixed(4) + ")";
      var settled = Math.abs(self.tx - self.x) < 0.05 && Math.abs(self.ty - self.y) < 0.05 && Math.abs(self.tzoom - self.zoom) < 0.0005;
      if (settled && !self.live) { self.raf = 0; return; }
      self.raf = requestAnimationFrame(step);
    }
    this.raf = requestAnimationFrame(step);
  };

  var cards = Array.prototype.slice.call(document.querySelectorAll(".xp-card"));
  var frames = cards.map(function (card) {
    var f = new Frame(card.querySelector(".xp-frame"), card);
    card._frame = f;
    return f;
  });
  var heroEl = document.querySelector(".xp-frame--hero");
  var hero = heroEl ? new Frame(heroEl, heroEl) : null;

  /* cursor chip */
  var chip = document.querySelector(".xp-chip");
  var chipState = { x: -100, y: -100, tx: -100, ty: -100, s: 0.5, ts: 0.5, raf: 0, on: false };
  function chipKick() {
    if (!chip || chipState.raf) return;
    function step() {
      chipState.x += (chipState.tx - chipState.x) * 0.2;
      chipState.y += (chipState.ty - chipState.y) * 0.2;
      chipState.s += (chipState.ts - chipState.s) * 0.18;
      chip.style.transform = "translate3d(" + chipState.x.toFixed(1) + "px," + chipState.y.toFixed(1) + "px,0) scale(" + chipState.s.toFixed(3) + ")";
      if (!chipState.on && Math.abs(chipState.ts - chipState.s) < 0.01) { chipState.raf = 0; return; }
      chipState.raf = requestAnimationFrame(step);
    }
    chipState.raf = requestAnimationFrame(step);
  }

  function wireFine() {
    cards.forEach(function (card) {
      var f = card._frame;
      card.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") f.on(); });
      card.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") f.off(); });
      card.addEventListener("focus", function () { f.on(); });
      card.addEventListener("blur", function () { f.off(); });
      f.el.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse") return;
        f.point(e);
        chipState.tx = e.clientX + 14; chipState.ty = e.clientY + 14;
        if (!chipState.on) {
          chipState.on = true; chipState.ts = 1; chip.classList.add("on");
          if (chipState.x < 0) { chipState.x = chipState.tx; chipState.y = chipState.ty; }
        }
        chipKick();
      });
      f.el.addEventListener("pointerleave", function () {
        chipState.on = false; chipState.ts = 0.5; chip.classList.remove("on"); chipKick();
      });
      card.addEventListener("pointerdown", function () { chipState.ts = 0.82; chipKick(); });
      card.addEventListener("pointerup", function () { chipState.ts = 1; chipKick(); });
    });
    if (hero) {
      hero.el.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") hero.point(e); });
      hero.el.addEventListener("pointerleave", function () { hero.tx = 0; hero.ty = 0; hero.kick(); });
    }
  }

  /* phones: the card most in view plays */
  function wireTouch() {
    if (!("IntersectionObserver" in window) || !frames.length) return;
    var ratios = new Map();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { ratios.set(en.target, en.intersectionRatio); });
      var best = null, bestR = 0.6;
      frames.forEach(function (f) { var r = ratios.get(f.el) || 0; if (r >= bestR) { best = f; bestR = r; } });
      frames.forEach(function (f) { if (f === best) f.on(); else f.off(); });
    }, { threshold: [0, 0.3, 0.6, 0.8, 1] });
    frames.forEach(function (f) { io.observe(f.el); });
  }

  if (fine.matches) wireFine(); else wireTouch();

  /* the hero frame on an entry page plays while it is on screen */
  if (hero && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) hero.on(); else hero.off(); });
    }, { threshold: 0.25 }).observe(hero.el);
  }

  /* the Open button leans toward the pointer */
  if (fine.matches && !reduced.matches) {
    Array.prototype.forEach.call(document.querySelectorAll(".xp-btn"), function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        btn.style.transform = "translate(" + (dx * 10).toFixed(1) + "px," + (dy * 8).toFixed(1) + "px)";
      });
      btn.addEventListener("pointerleave", function () { btn.style.transform = ""; });
      btn.addEventListener("pointerdown", function () { btn.style.transform = "scale(0.97)"; });
    });
  }

  /* ---------- entrances ---------- */
  var risers = Array.prototype.slice.call(document.querySelectorAll(".xp-cell, .xp-section, .xp-again, .xp-next"));
  if ("IntersectionObserver" in window && !reduced.matches) {
    // Anything already scrolled past also counts as seen, so a jump never leaves a blank gap.
    var catchUp = function () {
      risers.forEach(function (el) {
        if (!el.classList.contains("in") && el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.add("in"); seen.unobserve(el);
        }
      });
    };
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        seen.unobserve(en.target);
      });
      catchUp();
    }, { rootMargin: "0px 0px -8% 0px" });
    risers.forEach(function (el) { seen.observe(el); });
    window.addEventListener("scroll", function () { requestAnimationFrame(catchUp); }, { passive: true });
  } else {
    risers.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- the hero dot grid ---------- */
  var field = null;
  var canvas = document.querySelector(".xp-field");
  if (canvas && canvas.getContext) field = makeField(canvas);

  function makeField(cv) {
    var ctx = cv.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, STEP = 28, dots = [];
    var base = "", hot = [251, 226, 72];
    var p = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    var wave = null; // {x, y, t0}
    var raf = 0;

    function recolor() {
      var cs = getComputedStyle(document.documentElement);
      var light = html.getAttribute("data-theme") === "light";
      base = light ? "rgba(10,10,10,0.18)" : "rgba(255,255,255,0.13)";
      hot = light ? [10, 10, 10] : [251, 226, 72];
      draw(performance.now());
    }
    function size() {
      var r = cv.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      STEP = W < 600 ? 22 : 28;
      dots = [];
      var ox = (W % STEP) / 2, oy = (H % STEP) / 2;
      for (var y = oy; y < H; y += STEP) for (var x = ox; x < W; x += STEP) dots.push(x, y);
      draw(performance.now());
    }
    function draw(now) {
      ctx.clearRect(0, 0, W, H);
      var R = W < 600 ? 120 : 190;
      var waveR = -1, waveW = 90;
      if (wave) {
        var age = (now - wave.t0) / 1000;
        waveR = age * 900;
        if (waveR > Math.max(W, H) * 1.4) { wave = null; waveR = -1; }
      }
      for (var i = 0; i < dots.length; i += 2) {
        var x = dots[i], y = dots[i + 1];
        var dx = x - p.x, dy = y - p.y, d = Math.sqrt(dx * dx + dy * dy);
        var t = d < R ? 1 - d / R : 0;
        if (wave) {
          var wdx = x - wave.x, wdy = y - wave.y, wd = Math.sqrt(wdx * wdx + wdy * wdy);
          var band = Math.abs(wd - waveR);
          if (band < waveW) t = Math.max(t, (1 - band / waveW) * 0.85);
        }
        if (t <= 0.001) {
          ctx.fillStyle = base;
          ctx.fillRect(x - 1, y - 1, 2, 2);
          continue;
        }
        var e = t * t * (3 - 2 * t);
        var push = d > 0 && d < R ? e * 10 / d : 0;
        var px = x + dx * push, py = y + dy * push;
        var s = 2 + e * 5;
        ctx.fillStyle = "rgba(" + hot[0] + "," + hot[1] + "," + hot[2] + "," + (0.18 + e * 0.82).toFixed(3) + ")";
        ctx.fillRect(px - s / 2, py - s / 2, s, s);
      }
    }
    function loop(now) {
      p.x += (p.tx - p.x) * 0.14; p.y += (p.ty - p.y) * 0.14;
      draw(now);
      var moving = Math.abs(p.tx - p.x) > 0.3 || Math.abs(p.ty - p.y) > 0.3;
      if (moving || wave) raf = requestAnimationFrame(loop); else raf = 0;
    }
    function kick() { if (!raf && !reduced.matches) raf = requestAnimationFrame(loop); }
    function burst(x, y) { if (reduced.matches) return; wave = { x: x, y: y, t0: performance.now() }; kick(); }

    var hostEl = cv.parentElement;
    window.addEventListener("pointermove", function (e) {
      var r = cv.getBoundingClientRect();
      if (e.clientY > r.bottom + 40) { p.tx = -9999; p.ty = -9999; if (p.x > -9000) { p.x = -9999; p.y = -9999; draw(performance.now()); } return; }
      var nx = e.clientX - r.left, ny = e.clientY - r.top;
      if (p.x < -9000) { p.x = nx; p.y = ny; }
      p.tx = nx; p.ty = ny; kick();
    }, { passive: true });
    hostEl.addEventListener("pointerdown", function (e) {
      var r = cv.getBoundingClientRect(); burst(e.clientX - r.left, e.clientY - r.top);
    });
    window.addEventListener("resize", size);
    recolor(); size();
    // A first wave from the heading, once, so the grid introduces itself.
    var h1 = document.querySelector(".xp-h1");
    if (h1) {
      var hr = h1.getBoundingClientRect(), cr = cv.getBoundingClientRect();
      setTimeout(function () { burst(hr.left - cr.left + hr.width * 0.15, hr.top - cr.top + hr.height * 0.6); }, 250);
    }
    return { recolor: recolor };
  }

  /* pause loops when the tab is hidden */
  document.addEventListener("visibilitychange", function () {
    frames.concat(hero ? [hero] : []).forEach(function (f) {
      if (!f.video) return;
      if (document.hidden) f.video.pause();
      else if (f.live && !reduced.matches) f.video.play().catch(function () {});
    });
  });
})();
