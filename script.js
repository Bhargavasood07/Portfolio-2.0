/* ==========================================================================
   Bhargava Sood — Portfolio v2 Motion & Interactions
   Stack: Vanilla JS + GSAP (ScrollTrigger, matchMedia) + Lenis
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = Boolean(window.gsap && window.ScrollTrigger);

  if (hasGSAP && !prefersReducedMotion) {
    document.documentElement.classList.add("js-ready");
  }

  /* ------------------------------------------------------------------------
     1. Footer Year & Live Delhi / India Local Time
     ------------------------------------------------------------------------ */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const clockEl = $("#localClock");
  const updateClock = () => {
    if (!clockEl) return;
    clockEl.textContent = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    }).format(new Date());
  };
  updateClock();
  window.setInterval(updateClock, 1000);

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer & Active Section Observer
     ------------------------------------------------------------------------ */
  const menuToggle = $("#menuToggle");
  const navLinks = $("#navLinks");
  const topbar = $(".topbar");

  const closeMobileMenu = () => {
    if (!navLinks || !menuToggle) return;
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  };

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    $$(".nav-link", navLinks).forEach((link) => {
      link.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("click", (event) => {
      if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) {
        closeMobileMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMobileMenu();
    });
  }

  const navAnchors = $$(".nav-link");
  const observedSections = navAnchors
    .map((link) => $(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && observedSections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navAnchors.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
          });
        });
      },
      { rootMargin: "-36% 0px -54% 0px", threshold: 0 }
    );
    observedSections.forEach((section) => sectionObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     3. Lenis Smooth Scrolling + Scroll Progress Hairline
     ------------------------------------------------------------------------ */
  let lenisInstance = null;
  const scrollProgressEl = $("#scrollProgress");

  const updateScrollChrome = (scrollY) => {
    if (topbar) {
      topbar.classList.toggle("scrolled", scrollY > 36);
    }
    if (scrollProgressEl) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
      scrollProgressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
  };

  if (!prefersReducedMotion && window.Lenis) {
    lenisInstance = new Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.1,
      anchors: true
    });

    lenisInstance.on("scroll", ({ scroll }) => {
      updateScrollChrome(scroll);
      if (hasGSAP) window.ScrollTrigger.update();
    });

    if (hasGSAP) {
      window.gsap.ticker.add((time) => lenisInstance.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenisInstance.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  } else {
    window.addEventListener(
      "scroll",
      () => updateScrollChrome(window.scrollY || window.pageYOffset),
      { passive: true }
    );
  }
  updateScrollChrome(window.scrollY || 0);

  const backTopBtn = $("#backTop");
  if (backTopBtn) {
    backTopBtn.addEventListener("click", () => {
      if (lenisInstance) {
        lenisInstance.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Preloader Curtain Reveal + Kinetic Hero Entrance
     ------------------------------------------------------------------------ */
  const preloader = $("#preloader");
  const preloaderBar = $("#preloaderBar");
  const preloaderPercent = $("#preloaderPercent");
  const heroLines = $$(".hero-line");
  const heroItems = $$(".hero-anim");
  let heroPlayed = false;

  const playHeroEntrance = () => {
    if (heroPlayed) return;
    heroPlayed = true;

    if (!hasGSAP || prefersReducedMotion) return;

    const heroCard = $("#heroCard");
    const tl = window.gsap.timeline({ defaults: { ease: "power4.out" } });
    tl.fromTo(
      heroLines,
      { yPercent: 118, rotationX: 26, opacity: 0, transformOrigin: "50% 100%" },
      { yPercent: 0, rotationX: 0, opacity: 1, duration: 0.95, stagger: 0.11, clearProps: "transform" }
    ).fromTo(
      heroItems,
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.78, stagger: 0.065, clearProps: "transform" },
      "-=0.58"
    );

    if (heroCard) {
      tl.fromTo(
        heroCard,
        { scale: 0.92, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.9, ease: "power3.out" },
        "-=0.7"
      );
    }
  };

  const dismissPreloader = () => {
    if (!preloader || preloader.dataset.done === "1") return;
    preloader.dataset.done = "1";

    if (!hasGSAP || prefersReducedMotion) {
      preloader.remove();
      playHeroEntrance();
      return;
    }

    const counter = { value: 0 };
    const tl = window.gsap.timeline({
      onComplete: () => {
        preloader.remove();
        playHeroEntrance();
      }
    });

    tl.to(counter, {
      value: 100,
      duration: 0.65,
      ease: "power2.out",
      onUpdate: () => {
        const val = Math.round(counter.value);
        if (preloaderPercent) {
          preloaderPercent.textContent = `${String(val).padStart(2, "0")}%`;
        }
        if (preloaderBar) {
          preloaderBar.style.transform = `scaleX(${val / 100})`;
        }
      }
    }).to(preloader, {
      yPercent: -100,
      duration: 0.75,
      ease: "power4.inOut"
    });
  };

  if (prefersReducedMotion || !hasGSAP) {
    if (preloader) preloader.remove();
  } else {
    window.gsap.set(heroLines, { yPercent: 118, rotationX: 26, opacity: 0, transformPerspective: 800 });
    window.gsap.set(heroItems, { y: 24, opacity: 0 });
    if (document.readyState === "complete") {
      dismissPreloader();
    } else {
      window.addEventListener("load", dismissPreloader, { once: true });
    }
    window.setTimeout(dismissPreloader, 2200);
  }

  /* ------------------------------------------------------------------------
     5. Kinetic Focus Phrase Rotator
     ------------------------------------------------------------------------ */
  const typedWord = $("#typedWord");
  const phrases = ["Machine Learning", "Data Analytics", "Python Development", "Frontend Projects"];
  let phraseIdx = 0;

  if (typedWord && !prefersReducedMotion) {
    window.setInterval(() => {
      phraseIdx = (phraseIdx + 1) % phrases.length;
      const nextText = phrases[phraseIdx];

      if (hasGSAP) {
        window.gsap.to(typedWord, {
          yPercent: -90,
          opacity: 0,
          duration: 0.24,
          ease: "power2.in",
          onComplete: () => {
            typedWord.textContent = nextText;
            window.gsap.fromTo(
              typedWord,
              { yPercent: 90, opacity: 0 },
              { yPercent: 0, opacity: 1, duration: 0.34, ease: "power3.out" }
            );
          }
        });
      } else {
        typedWord.textContent = nextText;
      }
    }, 2700);
  }

  /* ------------------------------------------------------------------------
     6. GSAP matchMedia: Responsive Scroll Animations & Desktop Studio Effects
     ------------------------------------------------------------------------ */
  const revealAllFallback = () => {
    $$(".reveal").forEach((el) => el.classList.add("is-visible"));
  };

  if (prefersReducedMotion) {
    revealAllFallback();
  } else if (hasGSAP) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const mm = gsap.matchMedia();

    // Shared GPU reveal helper (transform + opacity only)
    const setupScrollReveals = (yOffset, duration, withScale = false) => {
      const revealEls = gsap.utils.toArray(".reveal").filter((el) => !el.classList.contains("is-visible"));
      if (revealEls.length) {
        gsap.set(revealEls, {
          opacity: 0,
          y: yOffset,
          scale: withScale ? 0.96 : 1
        });

        ScrollTrigger.batch(revealEls, {
          start: "top 91%",
          once: true,
          onEnter: (batch) => {
            batch.forEach((el) => el.classList.add("is-visible"));
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              scale: 1,
              duration,
              stagger: 0.085,
              ease: "power3.out",
              clearProps: "transform"
            });
          }
        });
      }

      // Cascade skill chips inside Bento stack
      const bentoChips = gsap.utils.toArray(".bento-wide .skill-chip");
      if (bentoChips.length) {
        gsap.fromTo(
          bentoChips,
          { opacity: 0, y: 12, scale: 0.92 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.45,
            stagger: 0.025,
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: ".bento-wide",
              start: "top 86%",
              once: true
            }
          }
        );
      }

      // Draw vertical laser rails & stagger timeline items
      gsap.utils.toArray(".timeline").forEach((timeline) => {
        const rail = $(".timeline-rail", timeline);
        const items = gsap.utils.toArray(".timeline-item", timeline);
        if (rail) {
          gsap.fromTo(
            rail,
            { scaleY: 0 },
            {
              scaleY: 1,
              duration: 1.1,
              ease: "power2.out",
              scrollTrigger: {
                trigger: timeline,
                start: "top 85%",
                once: true
              }
            }
          );
        }
        if (items.length) {
          gsap.fromTo(
            items,
            { opacity: 0, x: -16 },
            {
              opacity: 1,
              x: 0,
              duration: 0.65,
              stagger: 0.14,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: timeline,
                start: "top 85%",
                once: true
              }
            }
          );
        }
      });

      // Animate skill meter scaleX bars on scroll
      gsap.utils.toArray(".meter-fill").forEach((bar) => {
        const targetLevel = parseFloat(getComputedStyle(bar).getPropertyValue("--level")) || 0.8;
        gsap.fromTo(
          bar,
          { scaleX: 0 },
          {
            scaleX: targetLevel,
            duration: 0.95,
            ease: "power3.out",
            scrollTrigger: {
              trigger: bar,
              start: "top 92%",
              once: true
            }
          }
        );
      });

      // Stat counter count-up
      gsap.utils.toArray(".counter").forEach((el) => {
        const target = parseInt(el.dataset.target || "0", 10);
        const pad = parseInt(el.dataset.pad || "0", 10);
        const obj = { val: 0 };

        gsap.to(obj, {
          val: target,
          duration: 1.35,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 92%",
            once: true
          },
          onUpdate: () => {
            const current = Math.round(obj.val);
            el.textContent = pad > 0 ? String(current).padStart(pad, "0") : String(current);
          }
        });
      });
    };

    // Interactive AI Neural Constellation Background (Desktop Only)
    const initConstellation = () => {
      const canvas = $("#bgCanvas");
      if (!canvas) return () => {};
      const ctx = canvas.getContext("2d");
      if (!ctx) return () => {};

      let width = window.innerWidth;
      let height = window.innerHeight;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);
      let rafId = 0;

      const mouse = { x: -9999, y: -9999, active: false };
      const nodeCount = Math.min(56, Math.max(32, Math.floor((width * height) / 28000)));
      const linkDist = 135;
      const mouseDist = 175;

      const nodes = Array.from({ length: nodeCount }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.36,
        vy: (Math.random() - 0.5) * 0.36,
        r: Math.random() * 1.4 + 0.9,
        color: idx % 3 === 0 ? "139, 124, 255" : "200, 241, 105"
      }));

      const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const onPointerMove = (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
      };

      const onPointerLeave = () => {
        mouse.active = false;
      };

      resize();
      window.addEventListener("resize", resize, { passive: true });
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("mouseleave", onPointerLeave);

      const render = () => {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;

          // Subtle mouse repulsion/gravity
          if (mouse.active) {
            const dx = mouse.x - n.x;
            const dy = mouse.y - n.y;
            const dist = Math.hypot(dx, dy);
            if (dist < mouseDist && dist > 1) {
              const force = (1 - dist / mouseDist) * 0.015;
              n.vx += (dx / dist) * force;
              n.vy += (dy / dist) * force;
            }
          }

          // Clamp velocity so drift stays graceful
          const speed = Math.hypot(n.vx, n.vy);
          if (speed > 0.7) {
            n.vx = (n.vx / speed) * 0.7;
            n.vy = (n.vy / speed) * 0.7;
          }

          // Connect to nearby nodes
          for (let j = i + 1; j < nodes.length; j++) {
            const m = nodes[j];
            const dx = n.x - m.x;
            const dy = n.y - m.y;
            const dist = Math.hypot(dx, dy);
            if (dist < linkDist) {
              const alpha = (1 - dist / linkDist) * 0.16;
              ctx.strokeStyle = `rgba(200, 241, 105, ${alpha.toFixed(3)})`;
              ctx.lineWidth = 0.75;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.stroke();
            }
          }

          // Connect to pointer
          if (mouse.active) {
            const mdx = n.x - mouse.x;
            const mdy = n.y - mouse.y;
            const mdist = Math.hypot(mdx, mdy);
            if (mdist < mouseDist) {
              const alpha = (1 - mdist / mouseDist) * 0.28;
              ctx.strokeStyle = `rgba(139, 124, 255, ${alpha.toFixed(3)})`;
              ctx.lineWidth = 0.9;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(mouse.x, mouse.y);
              ctx.stroke();
            }
          }

          ctx.fillStyle = `rgba(${n.color}, 0.55)`;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fill();
        }

        rafId = window.requestAnimationFrame(render);
      };

      rafId = window.requestAnimationFrame(render);

      return () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("mouseleave", onPointerLeave);
        ctx.clearRect(0, 0, width, height);
      };
    };

    // DESKTOP (Fine pointer & >= 769px): Neural canvas, cursor ring, spotlights, 3D tilt, magnetic CTAs
    mm.add("(min-width: 769px) and (pointer: fine)", () => {
      setupScrollReveals(30, 0.85, true);

      const cleanups = [initConstellation()];

      // Precision trailing cursor ring
      const cursorRing = $("#cursorRing");
      const cursorLabel = $("#cursorLabel");
      if (cursorRing) {
        gsap.set(cursorRing, { scale: 0.48 });
        const xTo = gsap.quickTo(cursorRing, "x", { duration: 0.18, ease: "power3.out" });
        const yTo = gsap.quickTo(cursorRing, "y", { duration: 0.18, ease: "power3.out" });
        const sTo = gsap.quickTo(cursorRing, "scale", { duration: 0.25, ease: "power3.out" });

        const onMove = (e) => {
          cursorRing.classList.add("active");
          xTo(e.clientX);
          yTo(e.clientY);
        };
        const onLeave = () => cursorRing.classList.remove("active");

        window.addEventListener("pointermove", onMove, { passive: true });
        document.addEventListener("mouseleave", onLeave);

        const setCursorState = (state, text = "") => {
          cursorRing.classList.toggle("is-hover", state === "hover");
          cursorRing.classList.toggle("has-label", state === "label");
          if (cursorLabel) cursorLabel.textContent = text;
          sTo(state === "label" ? 1 : state === "hover" ? 0.82 : 0.48);
        };

        $$("a, button, .filter-pill, .skill-chip").forEach((el) => {
          const enter = () => setCursorState("hover");
          const leave = () => setCursorState("default");
          el.addEventListener("mouseenter", enter);
          el.addEventListener("mouseleave", leave);
          cleanups.push(() => {
            el.removeEventListener("mouseenter", enter);
            el.removeEventListener("mouseleave", leave);
          });
        });

        $$(".project-visual").forEach((el) => {
          const enter = () => setCursorState("label", "OPEN");
          const leave = () => setCursorState("default");
          el.addEventListener("mouseenter", enter);
          el.addEventListener("mouseleave", leave);
          cleanups.push(() => {
            el.removeEventListener("mouseenter", enter);
            el.removeEventListener("mouseleave", leave);
          });
        });

        cleanups.push(() => {
          window.removeEventListener("pointermove", onMove);
          document.removeEventListener("mouseleave", onLeave);
          cursorRing.classList.remove("active", "is-hover", "has-label");
        });
      }

      // Hero interactive spotlight gradient
      const hero = $(".hero");
      if (hero) {
        const onHeroMove = (event) => {
          const rect = hero.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / rect.width) * 100;
          const y = ((event.clientY - rect.top) / rect.height) * 100;
          hero.style.setProperty("--pointer-x", `${x.toFixed(2)}%`);
          hero.style.setProperty("--pointer-y", `${y.toFixed(2)}%`);
        };
        hero.addEventListener("pointermove", onHeroMove, { passive: true });
        cleanups.push(() => hero.removeEventListener("pointermove", onHeroMove));
      }

      // Bento & project card surface radial spotlight
      $$(".spotlight-card").forEach((card) => {
        const onCardMove = (event) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--card-x", `${event.clientX - rect.left}px`);
          card.style.setProperty("--card-y", `${event.clientY - rect.top}px`);
        };
        card.addEventListener("pointermove", onCardMove, { passive: true });
        cleanups.push(() => card.removeEventListener("pointermove", onCardMove));
      });

      // Magnetic CTA buttons
      $$(".magnetic").forEach((btn) => {
        const xTo = gsap.quickTo(btn, "x", { duration: 0.35, ease: "power3.out" });
        const yTo = gsap.quickTo(btn, "y", { duration: 0.35, ease: "power3.out" });

        const onMove = (event) => {
          const rect = btn.getBoundingClientRect();
          const dx = event.clientX - rect.left - rect.width / 2;
          const dy = event.clientY - rect.top - rect.height / 2;
          xTo(dx * 0.24);
          yTo(dy * 0.3);
        };

        const onLeave = () => {
          gsap.to(btn, { x: 0, y: 0, duration: 0.55, ease: "elastic.out(1, 0.45)" });
        };

        btn.addEventListener("pointermove", onMove, { passive: true });
        btn.addEventListener("pointerleave", onLeave);
        cleanups.push(() => {
          btn.removeEventListener("pointermove", onMove);
          btn.removeEventListener("pointerleave", onLeave);
          gsap.set(btn, { clearProps: "transform" });
        });
      });

      // Subtle 3D portrait card tilt + scroll parallax
      const heroCard = $("#heroCard");
      if (heroCard) {
        const rxTo = gsap.quickTo(heroCard, "rotationX", { duration: 0.4, ease: "power3.out" });
        const ryTo = gsap.quickTo(heroCard, "rotationY", { duration: 0.4, ease: "power3.out" });

        const onCardMove = (event) => {
          const rect = heroCard.getBoundingClientRect();
          const px = (event.clientX - rect.left) / rect.width - 0.5;
          const py = (event.clientY - rect.top) / rect.height - 0.5;
          rxTo(py * -8);
          ryTo(px * 8);
        };

        const onCardLeave = () => {
          rxTo(0);
          ryTo(0);
        };

        gsap.set(heroCard, { transformPerspective: 900, rotationZ: 1.5 });
        heroCard.addEventListener("pointermove", onCardMove, { passive: true });
        heroCard.addEventListener("pointerleave", onCardLeave);
        cleanups.push(() => {
          heroCard.removeEventListener("pointermove", onCardMove);
          heroCard.removeEventListener("pointerleave", onCardLeave);
          gsap.set(heroCard, { clearProps: "transform" });
        });

        gsap.to(heroCard, {
          y: -28,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: true
          }
        });
      }

      // Scroll-scrubbed monumental footer signature reveal
      const footerSig = $(".footer-signature");
      if (footerSig) {
        gsap.fromTo(
          footerSig,
          { y: 38, scale: 0.94 },
          {
            y: 0,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".footer",
              start: "top 92%",
              end: "bottom bottom",
              scrub: 0.8
            }
          }
        );
      }

      return () => cleanups.forEach((fn) => fn());
    });

    // MOBILE & TOUCH (Battery-friendly GPU reveals without heavy pointer listeners)
    mm.add("(max-width: 768px), (pointer: coarse)", () => {
      setupScrollReveals(18, 0.55, false);
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
  } else if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    $$(".reveal").forEach((el) => revealObserver.observe(el));
  } else {
    revealAllFallback();
  }

  /* ------------------------------------------------------------------------
     7. Project Category Filter Pills
     ------------------------------------------------------------------------ */
  const filterPills = $$(".filter-pill");
  const projectCards = $$(".project-card");

  if (filterPills.length && projectCards.length) {
    filterPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const filter = pill.dataset.filter || "all";

        filterPills.forEach((btn) => btn.classList.toggle("active", btn === pill));

        const visibleCards = [];
        projectCards.forEach((card) => {
          const categories = (card.dataset.category || "").split(/\s+/).filter(Boolean);
          const matches = filter === "all" || categories.includes(filter);
          card.classList.toggle("is-filtered-out", !matches);
          if (matches) {
            card.classList.add("is-visible");
            visibleCards.push(card);
          }
        });

        if (hasGSAP && !prefersReducedMotion && visibleCards.length) {
          window.gsap.killTweensOf(visibleCards);
          window.gsap.fromTo(
            visibleCards,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              stagger: 0.05,
              ease: "power3.out",
              clearProps: "transform"
            }
          );
          window.ScrollTrigger.refresh();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. Project Details Modal Popup
     ------------------------------------------------------------------------ */
  const modal = $("#projectModal");
  const modalTitle = $("#modalTitle");
  const modalType = $("#modalType");
  const modalDescription = $("#modalDescription");
  const modalTags = $("#modalTags");
  const modalRepo = $("#modalRepo");
  const modalDemo = $("#modalDemo");
  const modalClose = $("#modalClose");

  const openProjectModal = (card) => {
    if (!card || !modal) return;
    modalTitle.textContent = card.dataset.projectTitle || "Project";
    modalType.textContent = card.dataset.projectType || "Project overview";
    modalDescription.textContent = card.dataset.projectDescription || "";

    modalTags.replaceChildren();
    (card.dataset.projectTags || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .forEach((tag) => {
        const chip = document.createElement("span");
        chip.textContent = tag;
        modalTags.append(chip);
      });

    modalRepo.href = card.dataset.projectRepo || "#";

    const demoUrl = (card.dataset.projectDemo || "").trim();
    modalDemo.hidden = !demoUrl;
    if (demoUrl) modalDemo.href = demoUrl;

    modal.showModal();
  };

  $$(".open-project").forEach((button) => {
    button.addEventListener("click", () => openProjectModal(button.closest(".project-card")));
  });

  $$(".project-visual").forEach((visual) => {
    visual.style.cursor = "pointer";
    visual.addEventListener("click", () => openProjectModal(visual.closest(".project-card")));
  });

  const closeModal = () => {
    if (modal && modal.open) modal.close();
  };

  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
    });
  }

  /* ------------------------------------------------------------------------
     9. One-Click Email Copy + "Copied!" Toast Notification
     ------------------------------------------------------------------------ */
  const toast = $("#toast");
  const toastText = $("#toastText");
  const copyBtn = $("#copyEmail");
  const copyBtnText = $("#copyEmailText");
  let toastTimer;
  let btnResetTimer;

  const showToast = (message) => {
    if (!toast) return;
    if (toastText) toastText.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2500);
  };

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = "bhargavasood5@gmail.com";
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
        } else {
          const helper = document.createElement("textarea");
          helper.value = email;
          helper.setAttribute("readonly", "");
          helper.style.position = "fixed";
          helper.style.opacity = "0";
          document.body.append(helper);
          helper.select();
          document.execCommand("copy");
          helper.remove();
        }

        copyBtn.classList.add("is-copied");
        if (copyBtnText) copyBtnText.textContent = "Copied!";
        showToast("Copied! bhargavasood5@gmail.com");

        window.clearTimeout(btnResetTimer);
        btnResetTimer = window.setTimeout(() => {
          copyBtn.classList.remove("is-copied");
          if (copyBtnText) copyBtnText.textContent = "Copy email address";
        }, 2200);
      } catch {
        showToast(`Email: ${email}`);
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. Mailto Contact Form Handler
     ------------------------------------------------------------------------ */
  const contactForm = $("#contactForm");
  const formStatus = $("#formStatus");

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;

      const values = new FormData(contactForm);
      const name = String(values.get("name") || "").trim();
      const mobile = String(values.get("mobile") || "").trim();
      const email = String(values.get("email") || "").trim();
      const subject = String(values.get("subject") || "").trim();
      const message = String(values.get("message") || "").trim();

      const body = [
        `Name: ${name}`,
        `Mobile: ${mobile || "Not provided"}`,
        `Email: ${email}`,
        "",
        message
      ].join("\n");

      const mailto = `mailto:bhargavasood5@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      if (formStatus) formStatus.textContent = "Opening your email application…";
      window.location.href = mailto;
    });
  }
});
