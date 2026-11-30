/* ==========================================================================
   PRADEEP FASHION — Luxury 3D Motion & Editorial Carousels Engine
   1. Interactive 3D Coverflow Image Carousel (Center-Focused + Tilted Sides)
   2. Vertical Portrait Carousel + Live Featured Portrait Stage
   3. Asymmetric Hero Chapter Switcher & Secondary Portrait Sync
   4. Smooth 3D Tilt + Specular Glare & GSAP Parallax + Three.js Hero Motes
   ========================================================================== */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isFinePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  /* ---------- 1. Asymmetric Split Hero Chapter Switcher ---------- */
  function initHeroChapters() {
    var carouselEl = document.getElementById("heroCarouselDesktop");
    var chapterBtns = document.querySelectorAll(".hero-chapter-btn[data-slide-to]");
    var secImg = document.getElementById("heroSecondaryImg");
    var secTitle = document.getElementById("heroSecondaryTitle");
    var secSub = document.getElementById("heroSecondarySub");

    if (!carouselEl || !chapterBtns.length) return;

    var secondaryData = [
      { img: "assets/img/products/mustard-mirror-kurta.jpg", title: "Zari & Mirror Silk", sub: "Festive Couture" },
      { img: "assets/img/products/white-chikankari-peach.jpg", title: "Organza Chikankari", sub: "Pastel Heritage" },
      { img: "assets/img/products/anarkali-suit.jpg", title: "Royal Bridal Flare", sub: "Handloom Edit" }
    ];

    function setActiveChapter(idx) {
      chapterBtns.forEach(function (btn, i) {
        btn.classList.toggle("active", i === idx);
      });
      var d = secondaryData[idx % secondaryData.length];
      if (secImg && d) secImg.src = d.img;
      if (secTitle && d) secTitle.textContent = d.title;
      if (secSub && d) secSub.textContent = d.sub;
    }

    chapterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = parseInt(btn.getAttribute("data-slide-to"), 10) || 0;
        if (window.bootstrap && window.bootstrap.Carousel) {
          var inst = window.bootstrap.Carousel.getOrCreateInstance(carouselEl);
          inst.to(idx);
        }
        setActiveChapter(idx);
      });
    });

    carouselEl.addEventListener("slid.bs.carousel", function (e) {
      if (typeof e.to === "number") setActiveChapter(e.to);
    });
  }

  /* ---------- 2. Interactive Vertical Portrait Carousel (Outfit Collections) ---------- */
  function initVerticalPortraitCarousel() {
    var viewport = document.querySelector(".vp-vertical-viewport");
    var cards = document.querySelectorAll(".vp-vertical-viewport .silhouette-card");
    var stageImg = document.getElementById("vpStageImg");
    var stageTag = document.getElementById("vpStageTag");
    var stageTitle = document.getElementById("vpStageTitle");
    var stageDesc = document.getElementById("vpStageDesc");
    var stageLink = document.getElementById("vpStageLink");
    var prevBtn = document.querySelector("[data-vp-prev]");
    var nextBtn = document.querySelector("[data-vp-next]");

    if (!viewport || !cards.length) return;
    var activeIndex = 0;

    function selectCard(idx, scrollIntoView) {
      activeIndex = (idx + cards.length) % cards.length;
      cards.forEach(function (c, i) {
        c.classList.toggle("vp-active", i === activeIndex);
      });
      var card = cards[activeIndex];
      var img = card.querySelector("img");
      var pill = card.querySelector(".silhouette-pill");
      var h3 = card.querySelector("h3");
      var sub = card.querySelector(".silhouette-info p span");

      if (stageImg && img) stageImg.src = img.getAttribute("src");
      if (stageTag && pill) stageTag.textContent = pill.textContent.trim();
      if (stageTitle && h3) stageTitle.textContent = h3.textContent.trim();
      if (stageDesc && sub) stageDesc.textContent = sub.textContent.trim() + " — Handpicked wholesale & boutique edition.";
      if (stageLink) stageLink.setAttribute("href", card.getAttribute("href") || "collections.html");

      if (scrollIntoView) {
        var canScrollViewport = viewport.scrollHeight > viewport.clientHeight + 8;
        if (canScrollViewport) {
          var vpRect = viewport.getBoundingClientRect();
          var cardRect = card.getBoundingClientRect();
          var targetScrollTop = viewport.scrollTop + (cardRect.top - vpRect.top) - 10;
          viewport.scrollTo({ top: Math.max(0, targetScrollTop), behavior: "smooth" });
        }
      }
    }

    cards.forEach(function (card, idx) {
      card.addEventListener("mouseenter", function () {
        selectCard(idx, false);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        selectCard(activeIndex - 1, true);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        selectCard(activeIndex + 1, true);
      });
    }

    selectCard(0, false);
  }

  /* ---------- 3. Interactive 3D Coverflow Image Carousel ---------- */
  function init3DCoverflow() {
    var stage = document.querySelector("[data-coverflow-stage]");
    if (!stage) return;
    var cards = Array.prototype.slice.call(stage.querySelectorAll(".product-card"));
    if (!cards.length) return;

    var wrap = stage.closest("[data-carousel]") || stage.parentElement;
    var prevBtns = wrap ? wrap.querySelectorAll("[data-prev]") : [];
    var nextBtns = wrap ? wrap.querySelectorAll("[data-next]") : [];
    var dotsWrap = wrap ? wrap.querySelector("[data-coverflow-dots]") : null;
    var current = Math.min(2, Math.floor(cards.length / 2));
    var total = cards.length;
    var dots = [];

    if (dotsWrap) {
      dotsWrap.innerHTML = "";
      cards.forEach(function (_, i) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "coverflow-dot" + (i === current ? " active" : "");
        dot.setAttribute("aria-label", "Focus outfit " + (i + 1));
        dot.addEventListener("click", function () {
          goTo(i);
        });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      });
    }

    function updatePositions() {
      cards.forEach(function (card, i) {
        var diff = i - current;
        if (diff > total / 2) diff -= total;
        if (diff < -total / 2) diff += total;

        if (diff === 0) {
          card.setAttribute("data-cf-offset", "0");
        } else if (diff === -1) {
          card.setAttribute("data-cf-offset", "-1");
        } else if (diff === 1) {
          card.setAttribute("data-cf-offset", "1");
        } else if (diff === -2) {
          card.setAttribute("data-cf-offset", "-2");
        } else if (diff === 2) {
          card.setAttribute("data-cf-offset", "2");
        } else {
          card.setAttribute("data-cf-offset", "hidden");
        }
      });

      dots.forEach(function (d, i) {
        d.classList.toggle("active", i === current);
      });
    }

    function goTo(idx) {
      current = (idx + total) % total;
      updatePositions();
    }

    cards.forEach(function (card, i) {
      card.addEventListener("click", function (e) {
        if (i !== current) {
          e.preventDefault();
          goTo(i);
        }
      });
    });

    prevBtns.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        goTo(current - 1);
      });
    });
    nextBtns.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        goTo(current + 1);
      });
    });

    // Touch swipe support on mobile & tablet
    var startX = 0;
    stage.addEventListener("touchstart", function (e) {
      if (e.touches && e.touches.length) startX = e.touches[0].clientX;
    }, { passive: true });

    stage.addEventListener("touchend", function (e) {
      if (!e.changedTouches || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 36) {
        goTo(dx < 0 ? current + 1 : current - 1);
      }
    }, { passive: true });

    updatePositions();
  }

  /* ---------- 4. Smooth 3D Tilt + Specular Glare (Desktop Fine Pointer) ---------- */
  function init3DTilt() {
    if (prefersReduced || !isFinePointer) return;
    var selectors = ".gallery-item, .product-card:not([data-cf-offset]), .silhouette-card, .cargo-card, .value-card, .info-card";
    var cards = document.querySelectorAll(selectors);
    if (!cards.length) return;

    cards.forEach(function (card) {
      var isGallery = card.classList.contains("gallery-item");
      var maxTilt = isGallery ? 6 : 4.8;
      var rafId = null;
      var targetRX = 0, targetRY = 0, curRX = 0, curRY = 0;
      var hovering = false;

      function animate() {
        curRX += (targetRX - curRX) * 0.16;
        curRY += (targetRY - curRY) * 0.16;

        if (!hovering && Math.abs(curRX) < 0.05 && Math.abs(curRY) < 0.05) {
          card.style.transform = "";
          card.classList.remove("is-tilting");
          rafId = null;
          return;
        }

        var lift = hovering ? -5 : 0;
        card.style.transform =
          "perspective(1000px) translate3d(0," + lift + "px,0) rotateX(" +
          curRX.toFixed(2) + "deg) rotateY(" + curRY.toFixed(2) + "deg)";
        rafId = requestAnimationFrame(animate);
      }

      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        targetRX = (0.5 - py) * maxTilt * 2;
        targetRY = (px - 0.5) * maxTilt * 2;
        card.style.setProperty("--glare-x", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--glare-y", (py * 100).toFixed(1) + "%");
        if (!hovering) {
          hovering = true;
          card.classList.add("is-tilting");
        }
        if (!rafId) rafId = requestAnimationFrame(animate);
      });

      card.addEventListener("mouseleave", function () {
        hovering = false;
        targetRX = 0;
        targetRY = 0;
        if (!rafId) rafId = requestAnimationFrame(animate);
      });
    });
  }

  /* ---------- 5. GSAP ScrollTrigger Parallax ---------- */
  function initGSAP() {
    if (prefersReduced || typeof window.gsap === "undefined") return;
    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;
    if (!ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    var aboutPhoto = document.querySelector(".about-photo");
    if (aboutPhoto && window.innerWidth >= 768) {
      gsap.fromTo(
        aboutPhoto,
        { y: 18, rotateX: 2 },
        {
          y: -18,
          rotateX: -2,
          ease: "none",
          scrollTrigger: {
            trigger: aboutPhoto,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.7
          }
        }
      );
    }

    document.querySelectorAll("[data-parallax]").forEach(function (el) {
      var speed = parseFloat(el.getAttribute("data-parallax")) || 30;
      gsap.to(el, {
        y: speed,
        ease: "none",
        scrollTrigger: {
          trigger: el.parentElement || el,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8
        }
      });
    });
  }

  /* ---------- 6. Lightweight Three.js Hero 3D Motes (Warm Ivory, Lavender & Champagne) ---------- */
  function initHeroThreeJS() {
    if (prefersReduced || window.innerWidth < 768 || typeof window.THREE === "undefined") return;
    var canvas = document.getElementById("hero3dCanvas");
    if (!canvas) return;

    var THREE = window.THREE;
    var container = canvas.parentElement;
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    } catch (err) {
      return;
    }

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(50, container.clientWidth / Math.max(container.clientHeight, 1), 0.1, 100);
    camera.position.z = 16;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(container.clientWidth, container.clientHeight, false);

    var spriteCanvas = document.createElement("canvas");
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    var ctx = spriteCanvas.getContext("2d");
    var grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.35, "rgba(255,255,255,0.65)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    var spriteTexture = new THREE.CanvasTexture(spriteCanvas);

    // Warm Ivory, Lavender & Champagne Gold Motes
    var palette = [
      new THREE.Color(0xC5A478),
      new THREE.Color(0xEFE6D5),
      new THREE.Color(0x8E6BBF),
      new THREE.Color(0xD8C9EC),
      new THREE.Color(0x6E4B9E),
      new THREE.Color(0xFAF7F2)
    ];

    var count = 78;
    var positions = new Float32Array(count * 3);
    var colors = new Float32Array(count * 3);
    var speeds = new Float32Array(count);

    for (var i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 28;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
      var c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      speeds[i] = 0.22 + Math.random() * 0.5;
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    var mat = new THREE.PointsMaterial({
      size: 0.42,
      map: spriteTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      depthWrite: false
    });

    var points = new THREE.Points(geo, mat);
    scene.add(points);

    var running = true;
    var raf = null;
    var clock = new THREE.Clock();

    function renderLoop() {
      if (!running) { raf = null; return; }
      var t = clock.getElapsedTime();
      var posArr = geo.attributes.position.array;
      for (var j = 0; j < count; j++) {
        posArr[j * 3 + 1] += speeds[j] * 0.007;
        posArr[j * 3] += Math.sin(t * 0.4 + j) * 0.002;
        if (posArr[j * 3 + 1] > 7.5) posArr[j * 3 + 1] = -7.5;
      }
      geo.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(renderLoop);
    }

    if ("IntersectionObserver" in window) {
      var heroIO = new IntersectionObserver(function (entries) {
        running = entries[0].isIntersecting && !document.hidden;
        if (running && !raf) renderLoop();
      }, { threshold: 0.05 });
      heroIO.observe(container);
    }

    renderLoop();
  }

  function boot() {
    initHeroChapters();
    initVerticalPortraitCarousel();
    init3DCoverflow();
    init3DTilt();
    initGSAP();
    initHeroThreeJS();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
