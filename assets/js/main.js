(function () {
  "use strict";

  /* Header */
  var header = document.querySelector(".header");
  var solid = document.body.dataset.header === "solid";
  function onScroll() {
    if (!header) return;
    if (solid || window.scrollY > 60) header.classList.add("is-solid");
    else header.classList.remove("is-solid");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Drawer */
  var drawer = document.querySelector(".drawer");
  var burger = document.querySelector(".burger");
  var closeBtn = document.querySelector(".drawer__close");
  if (burger) burger.addEventListener("click", function () {
    drawer.classList.add("is-open");
    document.body.classList.add("lock");
  });
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove("is-open");
    document.body.classList.remove("lock");
  }
  if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
  if (drawer) drawer.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeDrawer); });

  /* Reveal */
  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && els.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add("in"); });
  }

  /* Gallery */
  var main = document.querySelector(".gallery__main");
  var thumbs = document.querySelectorAll(".thumbs button");
  if (main && thumbs.length) {
    var lightbox = document.querySelector(".lightbox");
    var lbImg = lightbox ? lightbox.querySelector("img") : null;
    var index = 0;
    var counter = document.querySelector(".gallery__count");

    function render(i) {
      var b = thumbs[i];
      if (!b) return;
      thumbs.forEach(function (t) { t.classList.remove("is-active"); });
      b.classList.add("is-active");
      index = i;
      var video = b.getAttribute("data-video");
      if (video) {
        main.innerHTML = '<video src="' + video + '" controls autoplay playsinline poster="' + (b.getAttribute("data-poster") || "") + '"></video><span class="gallery__zoom">Film</span>';
      } else {
        var src = b.getAttribute("data-full");
        main.innerHTML = '<img src="' + src + '" alt=""><span class="gallery__zoom">Click to enlarge</span>';
      }
      if (counter) counter.textContent = (i + 1) + " / " + thumbs.length;
    }

    if (counter) counter.textContent = "1 / " + thumbs.length;

    thumbs.forEach(function (b, i) { b.addEventListener("click", function () { render(i); }); });

    /* Swipe gallery on touch devices */
    var sx = 0, sy = 0;
    main.addEventListener("touchstart", function (e) {
      if (e.target.tagName === "VIDEO") return;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    }, { passive: true });
    main.addEventListener("touchend", function (e) {
      if (e.target.tagName === "VIDEO") return;
      var dx = e.changedTouches[0].clientX - sx;
      var dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        var next = (index + (dx < 0 ? 1 : -1) + thumbs.length) % thumbs.length;
        render(next);
      }
    }, { passive: true });

    if (lightbox && lbImg) {
      var lbClose = lightbox.querySelector(".lightbox__close");
      var lbPrev = lightbox.querySelector(".lightbox__prev");
      var lbNext = lightbox.querySelector(".lightbox__next");

      main.addEventListener("click", function (e) {
        if (e.target.tagName !== "IMG") return;
        lbImg.src = e.target.src;
        lightbox.classList.add("is-open");
        document.body.classList.add("lock");
      });
      function closeLb() {
        lightbox.classList.remove("is-open");
        document.body.classList.remove("lock");
      }
      function step(d) {
        var next = (index + d + thumbs.length) % thumbs.length;
        if (thumbs[next].getAttribute("data-video")) { render(next); return; }
        render(next);
        lbImg.src = thumbs[next].getAttribute("data-full");
      }
      if (lbClose) lbClose.addEventListener("click", closeLb);
      if (lbPrev) lbPrev.addEventListener("click", function () { step(-1); });
      if (lbNext) lbNext.addEventListener("click", function () { step(1); });
      lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLb(); });
      document.addEventListener("keydown", function (e) {
        if (!lightbox.classList.contains("is-open")) return;
        if (e.key === "Escape") closeLb();
        if (e.key === "ArrowLeft") step(-1);
        if (e.key === "ArrowRight") step(1);
      });
    }
  }

  /* Mobile description toggle */
  var desc = document.querySelector(".pdp__desc");
  var descToggle = document.querySelector(".desc-toggle");
  if (desc && descToggle) {
    if (window.matchMedia("(max-width: 700px)").matches) {
      desc.classList.add("is-clamped");
      if (desc.scrollHeight <= desc.clientHeight + 8) {
        desc.classList.remove("is-clamped");
        descToggle.remove();
      } else {
        descToggle.addEventListener("click", function () {
          var clamped = desc.classList.toggle("is-clamped");
          descToggle.textContent = clamped ? "Read more" : "Show less";
        });
      }
    } else {
      descToggle.remove();
    }
  }

  /* Index / grid filter */
  var q = document.getElementById("q");
  var rows = Array.prototype.slice.call(document.querySelectorAll(".index-row"));
  var cards = Array.prototype.slice.call(document.querySelectorAll(".card[data-text]"));
  var chips = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
  var counter = document.getElementById("count");
  var activeSeries = "all";

  function apply() {
    var term = (q && q.value ? q.value : "").toLowerCase().trim();
    var shown = 0;
    rows.forEach(function (row) {
      var okSeries = activeSeries === "all" || row.getAttribute("data-series") === activeSeries;
      var okTerm = !term || row.getAttribute("data-text").indexOf(term) !== -1;
      var ok = okSeries && okTerm;
      row.style.display = ok ? "" : "none";
      if (ok) shown++;
    });
    if (cards.length) {
      shown = 0;
      cards.forEach(function (card) {
        var ok = !term || card.getAttribute("data-text").indexOf(term) !== -1;
        card.style.display = ok ? "" : "none";
        if (ok) shown++;
      });
    }
    if (counter) counter.textContent = shown + " / " + (rows.length || cards.length) + " references";
  }
  var qp = new URLSearchParams(window.location.search);
  if (q && qp.get('q')) q.value = qp.get('q');
  if (q) q.addEventListener('input', apply);
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) { c.classList.remove("is-active"); });
      chip.classList.add("is-active");
      activeSeries = chip.getAttribute("data-filter");
      apply();
    });
  });
  if (rows.length || cards.length) apply();

  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
