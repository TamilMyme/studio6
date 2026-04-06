/**
 * Studio 6 Family Spa — site interactions
 * Header metrics, scroll progress, parallax hero, scroll-spy nav, reveals, lightbox, testimonials
 */

(function () {
  "use strict";

  var docEl = document.documentElement;
  var header = document.getElementById("site-header");
  var navToggle = document.getElementById("nav-toggle");
  var primaryNav = document.getElementById("primary-nav");
  var navLinks = primaryNav ? primaryNav.querySelectorAll(".nav-link") : [];
  var yearEl = document.getElementById("year");
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxCaption = document.getElementById("lightbox-caption");
  var lightboxClose = document.getElementById("lightbox-close");
  var galleryButtons = document.querySelectorAll(".gallery-item[data-lightbox]");
  var testimonialTrack = document.getElementById("testimonial-track");
  var testimonialViewport = testimonialTrack ? testimonialTrack.parentElement : null;
  var testimonialPrev = document.getElementById("testimonial-prev");
  var testimonialNext = document.getElementById("testimonial-next");
  var testimonialDots = document.getElementById("testimonial-dots");
  var scrollProgressEl = document.getElementById("scroll-progress");
  var heroSection = document.querySelector(".hero");
  var heroBg = document.querySelector(".hero-bg");

  var sections = document.querySelectorAll("main section[id]");
  var navSectionLinks = document.querySelectorAll(".nav-link[data-nav-section]");

  var HEADER_OFFSET = 72;
  var testimonialIndex = 0;
  var testimonialSlides = testimonialTrack ? testimonialTrack.children.length : 0;
  var testimonialTimer = null;
  var slideWidthPx = 0;
  var ticking = false;

  /* ---- Year in footer ---- */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---- Layout: header height for CSS scroll-margin & smooth scroll ---- */
  function setHeaderMetrics() {
    if (!header) return;
    var h = header.offsetHeight;
    docEl.style.setProperty("--header-h", h + "px");
    HEADER_OFFSET = h;
  }

  /* ---- Scroll progress bar ---- */
  function updateScrollProgress() {
    if (!scrollProgressEl) return;
    var h = docEl.scrollHeight - docEl.clientHeight;
    var p = h > 0 ? window.scrollY / h : 0;
    scrollProgressEl.style.setProperty("--scroll-progress", String(Math.min(1, Math.max(0, p))));
  }

  /* ---- Subtle hero parallax (respects reduced motion via CSS) ---- */
  function updateHeroParallax() {
    if (!heroSection || !heroBg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      heroBg.style.setProperty("--hero-parallax", "0px");
      return;
    }
    var rect = heroSection.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    var y = window.scrollY * 0.18;
    heroBg.style.setProperty("--hero-parallax", y + "px");
  }

  function onScrollFrame() {
    updateScrollProgress();
    updateHeroParallax();
    updateActiveNav();
    ticking = false;
  }

  function requestScrollUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScrollFrame);
    }
  }

  /* ---- Scroll spy: highlight nav by section ---- */
  function updateActiveNav() {
    if (!navSectionLinks.length || !sections.length) return;
    var pos = window.scrollY + HEADER_OFFSET + 32;
    var currentId = sections[0] ? sections[0].id : "home";

    sections.forEach(function (section) {
      var top = section.offsetTop;
      if (top <= pos) {
        currentId = section.id;
      }
    });

    /* At page bottom, force last section */
    var nearBottom = window.innerHeight + window.scrollY >= docEl.scrollHeight - 4;
    if (nearBottom && sections.length) {
      currentId = sections[sections.length - 1].id;
    }

    navSectionLinks.forEach(function (link) {
      var sec = link.getAttribute("data-nav-section");
      link.classList.toggle("is-active", sec === currentId);
    });
  }

  /* ---- Sticky header background ---- */
  function onScrollHeader() {
    if (!header) return;
    if (window.scrollY > 32) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  }

  window.addEventListener(
    "scroll",
    function () {
      onScrollHeader();
      requestScrollUpdate();
    },
    { passive: true }
  );

  window.addEventListener(
    "resize",
    function () {
      setHeaderMetrics();
      measureTestimonialSlides();
      requestScrollUpdate();
    },
    { passive: true }
  );

  setHeaderMetrics();
  onScrollHeader();
  requestScrollUpdate();

  /* ---- Mobile navigation ---- */
  function setNavOpen(open) {
    if (!navToggle || !primaryNav) return;
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    primaryNav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
  }

  function closeNav() {
    setNavOpen(false);
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", function () {
      var expanded = navToggle.getAttribute("aria-expanded") === "true";
      setNavOpen(!expanded);
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.matchMedia("(max-width: 899px)").matches) {
          closeNav();
        }
      });
    });
  }

  /* ---- Smooth scroll with offset for fixed header ---- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      var id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      setHeaderMetrics();
      var top = target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    });
  });

  /* ---- Scroll reveals + stagger delays + variants ---- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  revealEls.forEach(function (el) {
    var delay = el.getAttribute("data-reveal-delay");
    if (delay) {
      el.style.setProperty("--reveal-delay", delay + "ms");
    }
  });

  if (revealEls.length && "IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---- Gallery lightbox ---- */
  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || "Gallery image";
    if (lightboxCaption) {
      lightboxCaption.textContent = caption || "";
    }
    lightbox.classList.add("is-active");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (lightboxClose) {
      lightboxClose.focus();
    }
  }

  function closeLightbox() {
    if (!lightbox || !lightboxImg) return;
    lightbox.classList.remove("is-active");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    lightboxImg.removeAttribute("src");
  }

  galleryButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var src = btn.getAttribute("data-lightbox");
      var cap = btn.getAttribute("data-caption") || "";
      if (src) openLightbox(src, cap);
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (lightbox && lightbox.classList.contains("is-active")) {
      closeLightbox();
      return;
    }
    closeNav();
  });

  /* ---- Testimonials slider ---- */
  function measureTestimonialSlides() {
    if (!testimonialViewport || !testimonialTrack || testimonialSlides < 1) return;
    slideWidthPx = testimonialViewport.offsetWidth;
    var cards = testimonialTrack.querySelectorAll(".testimonial-card");
    cards.forEach(function (card) {
      card.style.flex = "0 0 " + slideWidthPx + "px";
      card.style.width = slideWidthPx + "px";
      card.style.maxWidth = slideWidthPx + "px";
    });
    testimonialTrack.style.width = testimonialSlides * slideWidthPx + "px";
    goToSlide(testimonialIndex, true);
  }

  function goToSlide(index, skipTransition) {
    if (!testimonialTrack || testimonialSlides < 1) return;
    if (index < 0) index = testimonialSlides - 1;
    if (index >= testimonialSlides) index = 0;
    testimonialIndex = index;
    if (slideWidthPx <= 0) measureTestimonialSlides();
    var offsetPx = -testimonialIndex * slideWidthPx;
    if (skipTransition) {
      testimonialTrack.style.transition = "none";
    }
    testimonialTrack.style.transform = "translateX(" + offsetPx + "px)";
    if (skipTransition) {
      testimonialTrack.offsetHeight;
      testimonialTrack.style.transition = "";
    }

    if (testimonialDots) {
      var dots = testimonialDots.querySelectorAll(".testimonial-dot");
      dots.forEach(function (dot, i) {
        dot.setAttribute("aria-selected", i === testimonialIndex ? "true" : "false");
      });
    }
  }

  function buildDots() {
    if (!testimonialDots || testimonialSlides < 2) return;
    testimonialDots.innerHTML = "";
    for (var i = 0; i < testimonialSlides; i++) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "testimonial-dot";
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", "Show testimonial " + (i + 1));
      dot.setAttribute("aria-selected", i === 0 ? "true" : "false");
      dot.addEventListener(
        "click",
        (function (idx) {
          return function () {
            goToSlide(idx);
            resetAutoplay();
          };
        })(i)
      );
      testimonialDots.appendChild(dot);
    }
  }

  function resetAutoplay() {
    if (testimonialTimer) clearInterval(testimonialTimer);
    if (testimonialSlides > 1) {
      testimonialTimer = setInterval(function () {
        goToSlide(testimonialIndex + 1);
      }, 6000);
    }
  }

  if (testimonialTrack && testimonialViewport && testimonialSlides > 0) {
    buildDots();
    measureTestimonialSlides();
    resetAutoplay();

    if (testimonialPrev) {
      testimonialPrev.addEventListener("click", function () {
        goToSlide(testimonialIndex - 1);
        resetAutoplay();
      });
    }
    if (testimonialNext) {
      testimonialNext.addEventListener("click", function () {
        goToSlide(testimonialIndex + 1);
        resetAutoplay();
      });
    }
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (testimonialTimer) clearInterval(testimonialTimer);
    } else {
      resetAutoplay();
    }
  });
})();
