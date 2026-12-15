/* ============================================================
   app.js — renders content.js into the page and wires up
   the navigation, scroll reveals and the two live networks.
   ============================================================ */
(function () {
  "use strict";

  var S = window.SITE || {};
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function rich(s) {
    return esc(s).replace(/\*([^*]+)\*/g, "<em>$1</em>").replace(/\n/g, "<br>");
  }
  function isTodo(s) { return typeof s === "string" && /^TODO:/i.test(s.trim()); }
  function has(v) { return v && !isTodo(v); }

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ───────────── hero ───────────── */
  if (has(S.eyebrow)) $("#heroEyebrow").textContent = S.eyebrow;
  if (has(S.status)) {
    var chip = document.createElement("span");
    chip.className = "chip";
    chip.innerHTML = '<i aria-hidden="true"></i>' + esc(S.status);
    $(".eyebrow").appendChild(chip);
  }
  if (has(S.lede)) $("#heroLede").textContent = S.lede;
  if (S.quick && S.quick.length) {
    $("#quickFacts").innerHTML = S.quick.map(function (f) {
      return '<div><dt>' + esc(f.label) + "</dt><dd>" + esc(f.value) + "</dd></div>";
    }).join("");
  }

  /* ───────────── about ───────────── */
  if (S.about) {
    var h2 = $("#about .h2");
    if (has(S.about.heading)) h2.innerHTML = rich(S.about.heading);
    $("#aboutProse").innerHTML = (S.about.paragraphs || []).filter(has).map(function (p) {
      return "<p>" + esc(p) + "</p>";
    }).join("");
    $("#factList").innerHTML = (S.about.facts || []).filter(function (f) { return has(f.value); }).map(function (f) {
      return "<div><dt>" + esc(f.label) + "</dt><dd>" + esc(f.value) + "</dd></div>";
    }).join("");
  }

  /* ───────────── lab copy ───────────── */
  if (S.lab) {
    if (has(S.lab.heading)) $("#lab .h2").innerHTML = rich(S.lab.heading);
    var note = $(".fineprint");
    if (has(S.lab.note) && note) note.textContent = S.lab.note;
  }

  /* ───────────── projects ───────────── */
  function linkList(links, cls) {
    return (links || []).filter(function (l) { return has(l.href); }).map(function (l) {
      var ext = /^https?:/i.test(l.href);
      return '<li><a class="' + (cls || "link") + '" href="' + esc(l.href) + '"' +
        (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + esc(l.label) +
        '<span aria-hidden="true">' + (ext ? "↗" : "→") + "</span></a></li>";
    }).join("");
  }

  var projects = (S.projects || []).filter(function (p) { return has(p.summary); });
  if (projects.length) {
    var out = [];
    projects.forEach(function (p, i) {
      if (i === 0) {
        out.push(
          '<article class="feature reveal">' +
            '<div class="feature__main">' +
              '<div class="row-head"><span class="idx">' + esc(p.index || "01") + "</span>" +
                '<span class="kind">' + esc(p.kind) + "</span>" +
                '<span class="year">' + esc(p.year) + "</span></div>" +
              "<h3 class=\"feature__title\">" + esc(p.title) + "</h3>" +
              '<p class="feature__summary">' + esc(p.summary) + "</p>" +
              (p.metrics && p.metrics.length
                ? '<dl class="metrics">' + p.metrics.map(function (m) {
                    return "<div><dt>" + esc(m.label) + "</dt><dd>" + esc(m.value) + "</dd></div>";
                  }).join("") + "</dl>"
                : "") +
              (p.stack && p.stack.length
                ? '<ul class="tags">' + p.stack.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>"
                : "") +
              '<ul class="links">' + linkList(p.links) + "</ul>" +
            "</div>" +
            '<div class="feature__side">' +
              '<p class="side-label">pipeline</p>' +
              '<ol class="pipeline">' + (p.pipeline || []).map(function (s) {
                return "<li>" + esc(s) + "</li>";
              }).join("") + "</ol>" +
            "</div>" +
          "</article>"
        );
      } else {
        out.push(
          '<article class="proj reveal">' +
            '<div class="proj__head"><span class="idx">' + esc(p.index) + "</span>" +
              '<span class="year">' + esc(p.year) + "</span></div>" +
            '<div class="proj__body">' +
              '<h3 class="proj__title">' + esc(p.title) + "</h3>" +
              '<p class="proj__kind">' + esc(p.kind) + "</p>" +
              '<p class="proj__summary">' + esc(p.summary) + "</p>" +
              (p.stack && p.stack.length
                ? '<ul class="tags">' + p.stack.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>"
                : "") +
            "</div>" +
            '<ul class="links">' + linkList(p.links) + "</ul>" +
          "</article>"
        );
      }
    });
    $("#projectList").innerHTML = out.join("");
  }
  if (has(S.workHeading)) $("#work .h2").innerHTML = rich(S.workHeading);

  /* ───────────── track ───────────── */
  if (S.track) {
    $("#trackList").innerHTML = S.track.map(function (t) {
      return '<li class="track__item reveal">' +
        '<span class="track__period">' + esc(t.period) + "</span>" +
        '<div class="track__main">' +
          '<h3 class="track__role">' + esc(t.role) + "</h3>" +
          '<p class="track__org">' + esc(t.org) + (t.place ? ' <span class="track__place">· ' + esc(t.place) + "</span>" : "") + "</p>" +
          (has(t.detail) ? '<p class="track__detail">' + esc(t.detail) + "</p>" : "") +
        "</div></li>";
    }).join("");
  }

  /* ───────────── stack ───────────── */
  if (S.stack) {
    $("#stackList").innerHTML = S.stack.map(function (g) {
      return '<div class="stack__group reveal"><h3 class="stack__name">' + esc(g.group) + "</h3>" +
        '<ul class="tags tags--plain">' + g.items.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") +
        "</ul></div>";
    }).join("");
  }
  if (S.studio) {
    $("#studioCard").innerHTML =
      '<p class="side-label">' + esc(S.studio.label || "Side project") + "</p>" +
      '<h3 class="aside-card__title">' + esc(S.studio.title) + "</h3>" +
      '<p class="aside-card__text">' + esc(S.studio.text) + "</p>" +
      '<ul class="links links--row">' + linkList(S.studio.links) + "</ul>";
  }

  /* ───────────── contact ───────────── */
  if (S.contact) {
    if (has(S.contact.heading)) $("#contact .h2").innerHTML = rich(S.contact.heading);
    if (has(S.contact.lede)) $("#contactLede").textContent = S.contact.lede;
    if (has(S.contact.email)) {
      var mail = $("#mailBtn");
      mail.href = "mailto:" + S.contact.email;
      mail.innerHTML = esc(S.contact.email) + '<span aria-hidden="true">↗</span>';
    }
    if (has(S.contact.resume)) {
      var rb = $("#resumeBtn");
      rb.href = S.contact.resume;
      rb.hidden = false;
    }
    $("#socialList").innerHTML = (S.contact.socials || []).filter(function (s) { return has(s.href); }).map(function (s) {
      return '<li><a href="' + esc(s.href) + '" target="_blank" rel="noopener noreferrer">' +
        "<span>" + esc(s.label) + "</span><b>" + esc(s.handle || "") + '</b><i aria-hidden="true">↗</i></a></li>';
    }).join("");
  }
  $("#year").textContent = new Date().getFullYear();

  /* ───────────── nav behaviour ───────────── */
  var nav = $("#nav"), bar = $("#progressBar"), toggle = $("#navToggle"), menu = $("#mobileMenu");

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
    nav.classList.toggle("is-scrolled", y > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function closeMenu() {
    menu.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
  }
  toggle.addEventListener("click", function () {
    var open = menu.hidden;
    menu.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);
  });
  $$("#mobileMenu a").forEach(function (a) { a.addEventListener("click", closeMenu); });

  // active section
  var sections = $$("main section[id]");
  var links = $$('.nav__links a[href^="#"]');
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (l) {
          l.classList.toggle("is-active", l.getAttribute("href") === "#" + e.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ───────────── reveals ───────────── */
  var revealEls = $$(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        var sibs = Array.prototype.slice.call(el.parentNode.children).filter(function (n) { return n.classList.contains("reveal"); });
        var i = Math.min(sibs.indexOf(el), 5);
        el.style.transitionDelay = (i > 0 ? i * 70 : 0) + "ms";
        el.classList.add("is-in");
        ro.unobserve(el);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
    revealEls.forEach(function (el) { ro.observe(el); });
  }

  /* ───────────── hero network ───────────── */
  var heroCanvas = $("#heroCanvas");
  if (heroCanvas && window.MLP) {
    var heroEpoch = $("#heroEpoch"), heroLoss = $("#heroLoss"), heroAcc = $("#heroAcc");
    var hero = MLP.createEngine({
      canvas: heroCanvas,
      spark: $("#heroSpark"),
      dataset: "spiral",
      hidden: 10,
      lr: 0.03,
      stepsPerFrame: 3,
      perClass: 120,
      autoReset: true,
      autoResetAfter: 3600,
      autoResetWarm: 40,
      onStats: function (s) {
        heroEpoch.textContent = s.epoch;
        heroLoss.textContent = s.loss.toFixed(3);
        heroAcc.textContent = Math.round(s.acc * 100) + "%";
      }
    });
    $("#liveMeta").textContent = "mlp 2→" + 10 + "→1";
    hero.warm(reduced ? 1200 : 700);
    if (!reduced) {
      if ("IntersectionObserver" in window) {
        var hio = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) hero.start(); else hero.stop();
          });
        }, { threshold: 0.05 });
        hio.observe(heroCanvas);
      } else { hero.start(); }
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) hero.stop();
      else if (!reduced) hero.start();
    });
  }

  /* ───────────── lab network ───────────── */
  var labCanvas = $("#labCanvas");
  if (labCanvas && window.MLP) {
    var labEpoch = $("#labEpoch"), labLoss = $("#labLoss"), labAcc = $("#labAcc"), labParams = $("#labParams");
    var playBtn = $("#playBtn"), resetBtn = $("#resetBtn"), hiddenRange = $("#hiddenRange"), hiddenOut = $("#hiddenOut");
    var currentClass = 0, touched = false;

    var lab = MLP.createEngine({
      canvas: labCanvas,
      dataset: "spiral",
      hidden: 10,
      lr: 0.03,
      stepsPerFrame: 2,
      perClass: 130,
      autoReset: false,
      onStats: function (s) {
        labEpoch.textContent = s.epoch;
        labLoss.textContent = s.loss.toFixed(3);
        labAcc.textContent = Math.round(s.acc * 100) + "%";
        labParams.textContent = s.params;
        playBtn.textContent = s.running ? "Pause" : "Train";
        playBtn.setAttribute("aria-pressed", String(!!s.running));
      }
    });
    labParams.textContent = lab.stats().params;
    lab.warm(320);

    function setPressed(container, attr, value) {
      $$("button", container).forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute(attr) === value));
      });
    }

    $("#datasetSeg").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-dataset]");
      if (!b) return;
      setPressed(this, "data-dataset", b.getAttribute("data-dataset"));
      lab.reset(b.getAttribute("data-dataset"));
      $("#labHint").textContent = "click to add a point";
      $("#labHint").classList.remove("is-hidden");
      if (!reduced) lab.start();
    });
    $("#lrSeg").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-lr]");
      if (!b) return;
      setPressed(this, "data-lr", b.getAttribute("data-lr"));
      lab.setLr(parseFloat(b.getAttribute("data-lr")));
    });
    $("#classSeg").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-class]");
      if (!b) return;
      currentClass = parseInt(b.getAttribute("data-class"), 10);
      setPressed(this, "data-class", b.getAttribute("data-class"));
    });
    hiddenRange.addEventListener("input", function () {
      hiddenOut.textContent = this.value;
      lab.setHidden(parseInt(this.value, 10));
      if (!reduced && !lab.isRunning()) lab.start();
    });
    playBtn.addEventListener("click", function () { lab.toggle(); });
    resetBtn.addEventListener("click", function () {
      lab.reset();
      if (!reduced) lab.start();
    });

    labCanvas.addEventListener("mousemove", function (e) {
      var r = labCanvas.getBoundingClientRect();
      lab.setCursor((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height, currentClass);
    });
    labCanvas.addEventListener("mouseleave", function () { lab.setCursor(null); });

    labCanvas.addEventListener("click", function (e) {
      var r = labCanvas.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width;
      var y = 1 - (e.clientY - r.top) / r.height;
      lab.addPoint(x, y, currentClass);
      if (!touched) {
        touched = true;
        $("#labHint").classList.add("is-hidden");
      }
      if (!lab.isRunning()) lab.start();
    });

    if (reduced) lab.warm(700);
    else {
      if ("IntersectionObserver" in window) {
        var lio = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) { if (!lab.isRunning()) lab.start(); }
            else lab.stop();
          });
        }, { threshold: 0.12 });
        lio.observe(labCanvas);
      } else { lab.start(); }
    }
  }
})();
