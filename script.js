/* ==========================================================================
   Bhargava Sood — A1-Inspired Editorial Scroll Motion & Interactions
   Primary Motion Stack: GSAP 3.12.5 + ScrollTrigger + Lenis 1.1.18
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = Boolean(window.gsap && window.ScrollTrigger);

  /* ------------------------------------------------------------------------
     1. Year & Live IST Clocks
     ------------------------------------------------------------------------ */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const updateISTClocks = () => {
    const formatted = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    }).format(new Date());

    const localClock = $("#localClock");
    const contactClock = $("#contactClock");
    if (localClock) localClock.textContent = formatted;
    if (contactClock) contactClock.textContent = `${formatted} IST`;
  };
  updateISTClocks();
  window.setInterval(updateISTClocks, 1000);

  /* ------------------------------------------------------------------------
     2. Lenis Smooth Scroll + Header Show/Hide + Top Progress Line
     ------------------------------------------------------------------------ */
  let lenis = null;
  const siteHeader = $("#siteHeader");
  const topProgress = $("#topProgress");
  const menuToggle = $("#menuToggle");
  const navList = $("#navList");
  let lastScrollY = window.scrollY || 0;

  const updateHeaderAndProgress = (scrollY) => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
    if (topProgress) {
      topProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (!siteHeader) return;
    siteHeader.classList.toggle("is-scrolled", scrollY > 80);

    const menuOpen = navList && navList.classList.contains("open");
    const focusInHeader = siteHeader.contains(document.activeElement);
    const delta = scrollY - lastScrollY;

    if (scrollY <= 80 || menuOpen || focusInHeader) {
      siteHeader.classList.remove("is-hidden");
    } else if (delta > 6 && scrollY > 140) {
      siteHeader.classList.add("is-hidden");
    } else if (delta < -4) {
      siteHeader.classList.remove("is-hidden");
    }

    lastScrollY = scrollY;
  };

  if (!prefersReducedMotion && window.Lenis) {
    lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.0
    });

    lenis.on("scroll", ({ scroll }) => {
      updateHeaderAndProgress(scroll);
      if (hasGSAP) window.ScrollTrigger.update();
    });

    if (hasGSAP) {
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  } else {
    window.addEventListener(
      "scroll",
      () => updateHeaderAndProgress(window.scrollY || window.pageYOffset),
      { passive: true }
    );
  }
  updateHeaderAndProgress(window.scrollY || 0);

  /* ------------------------------------------------------------------------
     3. Accessible Mobile Menu & Smooth Anchor History / Focus
     ------------------------------------------------------------------------ */
  const closeMenu = () => {
    if (!navList || !menuToggle) return;
    navList.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  };

  if (menuToggle && navList) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navList.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      if (isOpen && siteHeader) siteHeader.classList.remove("is-hidden");
    });

    document.addEventListener("click", (event) => {
      if (!navList.contains(event.target) && !menuToggle.contains(event.target)) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  // Smooth anchor scrolling preserving history and keyboard focus
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;
      const target = $(href);
      if (!target) return;

      event.preventDefault();
      closeMenu();

      if (window.history && window.history.pushState) {
        window.history.pushState(null, "", href);
      }

      if (lenis && !prefersReducedMotion) {
        lenis.scrollTo(target, { offset: -76 });
      } else {
        target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      }

      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
  });

  // Active nav section tracking
  const navLinks = $$(".nav-link");
  const navTargets = navLinks.map((l) => $(l.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && navTargets.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    navTargets.forEach((sec) => observer.observe(sec));
  }

  /* ------------------------------------------------------------------------
     4. Rotating Focus Text (Zero Layout Shift)
     ------------------------------------------------------------------------ */
  const typedWord = $("#typedWord");
  const focusPhrases = [
    "Machine Learning",
    "Data Analytics",
    "Python Development",
    "Frontend Projects"
  ];
  let focusIndex = 0;

  if (typedWord && !prefersReducedMotion) {
    window.setInterval(() => {
      focusIndex = (focusIndex + 1) % focusPhrases.length;
      const next = focusPhrases[focusIndex];

      if (hasGSAP) {
        window.gsap.to(typedWord, {
          yPercent: -80,
          opacity: 0,
          duration: 0.22,
          ease: "power2.in",
          onComplete: () => {
            typedWord.textContent = next;
            window.gsap.fromTo(
              typedWord,
              { yPercent: 80, opacity: 0 },
              { yPercent: 0, opacity: 1, duration: 0.3, ease: "power3.out" }
            );
          }
        });
      } else {
        typedWord.textContent = next;
      }
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     5. Hero Entrance (< 1.4s total, no blocking preloader) & GSAP matchMedia
     ------------------------------------------------------------------------ */
  if (hasGSAP && !prefersReducedMotion) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    // Immediate non-blocking Hero Entrance (< 1.3s total)
    const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });
    heroTl
      .from(".hero-grid-bg", { opacity: 0, duration: 0.3 })
      .from(".hero-eyebrow", { opacity: 0, y: 12, duration: 0.35 }, 0.08)
      .from(".hero-line", { yPercent: 105, duration: 0.65, stagger: 0.08 }, 0.14)
      .from(
        ".hero-lead, .hero-focus-row, .hero-ctas, .hero-availability",
        { y: 18, opacity: 0, duration: 0.5, stagger: 0.06, clearProps: "transform" },
        0.34
      )
      .fromTo(
        ".portrait-clip",
        { clipPath: "inset(100% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.72, ease: "expo.out", clearProps: "clipPath" },
        0.24
      )
      .from("#heroDataDot", { scale: 0, opacity: 0, duration: 0.35 }, 0.75);

    const mm = gsap.matchMedia();

    // Helper: Snapshot, Experiments, Highlights & Footer reveals
    const setupCoreReveals = (yDist = 24) => {
      // Snapshot strip (short fade-and-rise stagger, always crisp)
      gsap.from(".snap-reveal", {
        opacity: 0,
        y: 18,
        duration: 0.55,
        stagger: 0.05,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: "#snapshot",
          start: "top 92%",
          once: true
        }
      });

      // More Experiments 2-column row fade-and-rise
      ScrollTrigger.batch(".exp-reveal", {
        start: "top 90%",
        once: true,
        onEnter: (batch) => {
          gsap.from(batch, {
            opacity: 0,
            y: 28,
            duration: 0.6,
            stagger: 0.07,
            ease: "power3.out",
            clearProps: "transform"
          });
        }
      });

      // Highlights editorial line reveal
      gsap.from(".highlight-reveal", {
        opacity: 0,
        clipPath: "inset(0% 100% 0% 0%)",
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "clipPath",
        scrollTrigger: {
          trigger: ".highlights-list",
          start: "top 90%",
          once: true
        }
      });
    };

    // Helper: About Highlight Word-Opacity Scrub (one paragraph only)
    const setupAboutWordScrub = () => {
      const para = $("#aboutHighlight");
      if (!para) return () => {};
      const originalText = para.textContent.trim();
      const words = originalText.split(/\s+/);
      para.textContent = "";

      const spans = words.map((word, idx) => {
        const span = document.createElement("span");
        span.className = "hl-word";
        span.textContent = idx < words.length - 1 ? `${word} ` : word;
        para.append(span);
        return span;
      });

      const tween = gsap.fromTo(
        spans,
        { opacity: 0.3 },
        {
          opacity: 1,
          stagger: 0.04,
          ease: "none",
          scrollTrigger: {
            trigger: para,
            start: "top 82%",
            end: "bottom 50%",
            scrub: 0.6
          }
        }
      );

      return () => {
        tween.scrollTrigger && tween.scrollTrigger.kill();
        tween.kill();
        para.textContent = originalText;
      };
    };

    // DESKTOP (>= 1024px): Full Pinned Choreography + Horizontal Gallery
    mm.add("(min-width: 1024px)", () => {
      const cleanups = [];
      setupCoreReveals(28);
      cleanups.push(setupAboutWordScrub());

      // Hero subtle scroll parallax (headline <= 8vh, portrait slower, indicator fades in first 8%)
      gsap.to(".hero-copy", {
        y: "-6vh",
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.6
        }
      });

      gsap.to("#heroPortrait", {
        y: "-3vh",
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.6
        }
      });

      gsap.to("#scrollIndicator", {
        opacity: 0,
        y: 10,
        ease: "none",
        scrollTrigger: {
          trigger: document.documentElement,
          start: "top top",
          end: "8% top",
          scrub: true
        }
      });

      gsap.to("#heroDataDot", {
        y: 34,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true
        }
      });

      // Journey: Pinned Left Heading + Downward Vertical Data Rail + Active Entry Contrast
      ScrollTrigger.create({
        trigger: "#journeyTrack",
        start: "top 110px",
        end: "bottom 75%",
        pin: "#journeyPin",
        pinSpacing: false
      });

      gsap.fromTo(
        "#journeyRail",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: "#journeyTrack",
            start: "top 75%",
            end: "bottom 68%",
            scrub: 0.5
          }
        }
      );

      const entries = $$(".journey-entry");
      entries.forEach((entry) => {
        gsap.from(entry, {
          opacity: 0.35,
          y: 22,
          duration: 0.6,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: entry,
            start: "top 82%",
            end: "bottom 42%",
            toggleClass: { targets: entry, className: "is-active" },
            toggleActions: "play none none reverse"
          }
        });
      });

      // Skills: Pinned Header + Subtle Depth Stack (total scroll kept compact)
      const skillCards = $$(".skill-card");
      if (skillCards.length) {
        ScrollTrigger.create({
          trigger: "#skillsPinContainer",
          start: "top 110px",
          end: "bottom 72%",
          pin: "#skillsHeader",
          pinSpacing: false
        });

        gsap.fromTo(
          "#skillsDataFill",
          { scaleX: 0.16 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: "#skillsStack",
              start: "top 72%",
              end: "bottom 70%",
              scrub: 0.5
            }
          }
        );

        skillCards.forEach((card, idx) => {
          gsap.from(card, {
            opacity: 0,
            y: 30,
            duration: 0.6,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: card,
              start: "top 88%",
              once: true
            }
          });

          if (idx < skillCards.length - 1) {
            gsap.to(card, {
              y: -16,
              scale: 0.96,
              ease: "none",
              scrollTrigger: {
                trigger: skillCards[idx + 1],
                start: "top 80%",
                end: "top 35%",
                scrub: 0.5
              }
            });
          }
        });
      }

      // Featured Work: Pinned Horizontal Gallery
      const featuredPin = $("#featuredPin");
      const featuredTrack = $("#featuredTrack");
      const featuredIndexEl = $("#featuredIndex");
      const featuredFill = $("#featuredProgressFill");
      const flagshipCards = $$(".flagship-card");

      if (featuredPin && featuredTrack && flagshipCards.length) {
        const getScrollDistance = () => Math.max(0, featuredTrack.scrollWidth - window.innerWidth + 48);

        const horizTween = gsap.to(featuredTrack, {
          x: () => -getScrollDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: featuredPin,
            start: "top 74px",
            end: () => `+=${getScrollDistance()}`,
            pin: true,
            scrub: 0.65,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              if (featuredFill) {
                featuredFill.style.transform = `scaleX(${Math.max(0.25, p).toFixed(4)})`;
              }
              if (featuredIndexEl) {
                const activeIdx = Math.min(
                  flagshipCards.length,
                  Math.max(1, Math.round(p * (flagshipCards.length - 1)) + 1)
                );
                featuredIndexEl.textContent = String(activeIdx).padStart(2, "0");
              }
            }
          }
        });

        // Subtle <= 6% internal visual parallax per flagship card
        flagshipCards.forEach((card) => {
          const inner = $(".visual-parallax-inner", card);
          if (!inner) return;
          gsap.fromTo(
            inner,
            { xPercent: -4 },
            {
              xPercent: 4,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                containerAnimation: horizTween,
                start: "left right",
                end: "right left",
                scrub: true
              }
            }
          );
        });
      }

      // Subtle Footer Lift & Reveal
      gsap.from("#footer .container", {
        opacity: 0.2,
        y: 26,
        duration: 0.65,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: "#footer",
          start: "top 92%",
          once: true
        }
      });

      return () => cleanups.forEach((fn) => fn && fn());
    });

    // TABLET (768px - 1023px): Simplified Vertical + Rail Draw
    mm.add("(min-width: 768px) and (max-width: 1023px)", () => {
      const cleanups = [];
      setupCoreReveals(22);
      cleanups.push(setupAboutWordScrub());

      gsap.fromTo(
        "#journeyRail",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: "#journeyTrack",
            start: "top 80%",
            end: "bottom 75%",
            scrub: 0.5
          }
        }
      );

      $$(".flagship-card, .skill-card").forEach((card) => {
        gsap.from(card, {
          opacity: 0,
          y: 24,
          duration: 0.55,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: { trigger: card, start: "top 90%", once: true }
        });
      });

      return () => cleanups.forEach((fn) => fn && fn());
    });

    // MOBILE (< 768px): Normal vertical flow, short fade-and-rise only, no pins
    mm.add("(max-width: 767px)", () => {
      setupCoreReveals(18);
      $$(".journey-entry, .skill-card, .flagship-card").forEach((card) => {
        gsap.from(card, {
          opacity: 0,
          y: 18,
          duration: 0.5,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: { trigger: card, start: "top 92%", once: true }
        });
      });
    });

    // Debounced resize + fonts/load ScrollTrigger refresh
    let resizeTimer;
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => ScrollTrigger.refresh(), 180);
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
    window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
  }

  /* ------------------------------------------------------------------------
     6. Accessible Case Study Modal (Focus Return + Lenis Pause/Resume)
     ------------------------------------------------------------------------ */
  const modal = $("#projectModal");
  const modalTitle = $("#modalTitle");
  const modalCategory = $("#modalCategory");
  const modalProblem = $("#modalProblem");
  const modalBuilt = $("#modalBuilt");
  const modalMeta = $("#modalMeta");
  const modalTags = $("#modalTags");
  const modalDemo = $("#modalDemo");
  const modalRepo = $("#modalRepo");
  const modalClose = $("#modalClose");
  let lastFocusedTrigger = null;

  const openModal = (card, triggerEl) => {
    if (!modal || !card) return;
    lastFocusedTrigger = triggerEl || document.activeElement;

    modalTitle.textContent = card.dataset.projectTitle || "Project";
    modalCategory.textContent = card.dataset.projectCategory || "Case Study";
    modalProblem.textContent = card.dataset.projectProblem || "";
    modalBuilt.textContent = card.dataset.projectBuilt || "";

    const role = card.dataset.projectRole || "";
    const status = card.dataset.projectStatus || "";
    modalMeta.textContent = [role, status].filter(Boolean).join(" · ");

    modalTags.replaceChildren();
    (card.dataset.projectTech || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .forEach((tag) => {
        const li = document.createElement("li");
        li.textContent = tag;
        modalTags.append(li);
      });

    modalRepo.href = card.dataset.projectRepo || "#";
    const demo = (card.dataset.projectDemo || "").trim();
    modalDemo.hidden = !demo;
    if (demo) modalDemo.href = demo;

    if (lenis) lenis.stop();
    modal.showModal();
    if (modalClose) modalClose.focus();
  };

  $$(".open-case-modal").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.closest(".flagship-card"), btn));
  });

  if (modal) {
    modal.addEventListener("close", () => {
      if (lenis) lenis.start();
      if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
        lastFocusedTrigger.focus();
      }
      lastFocusedTrigger = null;
    });

    modal.addEventListener("click", (event) => {
      if (event.target === modal) modal.close();
    });
  }

  if (modalClose && modal) {
    modalClose.addEventListener("click", () => modal.close());
  }

  /* ------------------------------------------------------------------------
     7. Copy Email & Honest Validated Contact Form
     ------------------------------------------------------------------------ */
  const toast = $("#toast");
  let toastTimer;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
  };

  const copyBtn = $("#copyEmail");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = "bhargavasood5@gmail.com";
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
        } else {
          const area = document.createElement("textarea");
          area.value = email;
          area.setAttribute("readonly", "");
          area.style.position = "fixed";
          area.style.opacity = "0";
          document.body.append(area);
          area.select();
          document.execCommand("copy");
          area.remove();
        }
        copyBtn.textContent = "Copied!";
        showToast("Copied bhargavasood5@gmail.com to clipboard.");
        window.setTimeout(() => { copyBtn.textContent = "Copy"; }, 2000);
      } catch {
        showToast(`Email: ${email}`);
      }
    });
  }

  const contactForm = $("#contactForm");
  const formStatus = $("#formStatus");
  const submitBtn = $("#submitBtn");
  const submitBtnLabel = $("#submitBtnLabel");

  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      formStatus.className = "form-status";

      // Honeypot check
      const hp = contactForm.querySelector('input[name="website"]');
      if (hp && hp.value.trim() !== "") {
        formStatus.textContent = "Submission blocked.";
        formStatus.classList.add("is-error");
        return;
      }

      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        formStatus.textContent = "Please complete all required fields with a valid email address.";
        formStatus.classList.add("is-error");
        return;
      }

      const data = new FormData(contactForm);
      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const org = String(data.get("organisation") || "").trim();
      const type = String(data.get("opportunityType") || "").trim();
      const message = String(data.get("message") || "").trim();

      if (submitBtn) submitBtn.disabled = true;
      if (submitBtnLabel) submitBtnLabel.textContent = "Preparing draft...";
      formStatus.textContent = "Preparing your email draft...";

      const bodyLines = [
        `Name: ${name}`,
        `Email: ${email}`,
        `Organisation: ${org || "Not specified"}`,
        `Opportunity Type: ${type}`,
        "",
        message
      ].join("\n");

      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(bodyLines);
          copied = true;
        }
      } catch {
        copied = false;
      }

      const subject = `[Portfolio Inquiry · ${type}] from ${name}`;
      const mailtoUrl = `mailto:bhargavasood5@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines)}`;

      window.setTimeout(() => {
        if (submitBtn) submitBtn.disabled = false;
        if (submitBtnLabel) submitBtnLabel.textContent = "Open Email Draft ↗";
        formStatus.classList.add("is-success");
        formStatus.textContent = copied
          ? "Opening your email app (a backup copy of your message is also in your clipboard). No server submission occurred."
          : "Opening your default email app addressed to bhargavasood5@gmail.com. No server submission occurred.";
        window.location.href = mailtoUrl;
      }, 220);
    });
  }
});
