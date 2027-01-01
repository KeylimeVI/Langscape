(() => {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");

  // 1. Hero 3D angled perspective card stack powered by Swiper CreativeEffect
  const heroDeck = document.querySelector(".hero-deck");
  if (heroDeck && typeof window.Swiper === "function") {
    const swiperEl = heroDeck.querySelector(".hero-swiper");
    const tabs = [...heroDeck.querySelectorAll(".hero-deck-dot")];
    const toggle = heroDeck.querySelector(".hero-deck-play");
    const prevBtn = heroDeck.querySelector(".hero-deck-prev");
    const nextBtn = heroDeck.querySelector(".hero-deck-next");
    const timerBar = heroDeck.querySelector(".hero-deck-timer-fill");
    const labelEl = heroDeck.querySelector(".hero-deck-label");
    const indexEl = heroDeck.querySelector(".hero-deck-index");
    const statusEl = heroDeck.querySelector('[role="status"]');
    const totalSlides = heroDeck.querySelectorAll(".swiper-slide").length;

    let autoplay = !motion.matches;
    let inView = !("IntersectionObserver" in window);

    function syncHeroSlides(swiper) {
      const realIndex = swiper.realIndex;
      if (indexEl) {
        indexEl.textContent = `${String(realIndex + 1).padStart(2, "0")} / ${String(totalSlides).padStart(2, "0")}`;
      }
      tabs.forEach((tab, i) => {
        tab.setAttribute("aria-pressed", String(i === realIndex));
      });
      swiper.slides.forEach((slide, i) => {
        const active = i === swiper.activeIndex;
        const video = slide.querySelector("video");
        if (active) {
          slide.removeAttribute("aria-hidden");
          if (labelEl && slide.dataset.label) labelEl.textContent = slide.dataset.label;
        } else {
          slide.setAttribute("aria-hidden", "true");
        }
        if (!video) return;
        if (!active || !autoplay || !inView || document.hidden || motion.matches) {
          video.pause();
        } else {
          if (!video.hasAttribute("src") && video.dataset.src) {
            video.src = video.dataset.src;
          }
          void video.play().catch(() => {});
        }
      });
    }

    function updateToggle(swiper) {
      if (!toggle) return;
      const playing = swiper.autoplay.running;
      const label = playing ? "Pause showcase autoplay" : "Resume showcase autoplay";
      toggle.setAttribute("aria-label", label);
      toggle.title = label;
      toggle.dataset.playing = String(playing);
      syncHeroSlides(swiper);
    }

    const swiper = new window.Swiper(swiperEl, {
      effect: "creative",
      loop: true,
      loopAdditionalSlides: 2,
      grabCursor: true,
      watchSlidesProgress: true,
      speed: motion.matches ? 0 : 620,
      creativeEffect: {
        perspective: false,
        limitProgress: 2,
        prev: {
          translate: ["18%", 0, 120],
          opacity: 0,
          scale: 1.04,
        },
        next: {
          translate: ["-11.5%", 0, -90],
          opacity: 0.62,
          scale: 1,
        },
      },
      autoplay: {
        enabled: autoplay && inView,
        delay: 6500,
        disableOnInteraction: false,
        pauseOnMouseEnter: false,
      },
      on: {
        slideChangeTransitionStart(instance) {
          const activeSlide = instance.slides[instance.activeIndex];
          const video = activeSlide && activeSlide.querySelector("video");
          if (video && video.readyState) video.currentTime = 0;
          if (timerBar) timerBar.style.transform = "scaleX(0)";
          syncHeroSlides(instance);
        },
        autoplayTimeLeft(_instance, _time, percentage) {
          if (timerBar && Number.isFinite(percentage)) {
            const fill = Math.min(1, Math.max(0, 1 - percentage));
            timerBar.style.transform = `scaleX(${fill})`;
          }
        },
        autoplayStart: updateToggle,
        autoplayStop: updateToggle,
        autoplayPause: syncHeroSlides,
        autoplayResume: syncHeroSlides,
      },
    });

    function setAutoplay(enabled) {
      autoplay = enabled;
      if (enabled && inView && !motion.matches) {
        if (!swiper.autoplay.running) swiper.autoplay.start();
      } else if (swiper.autoplay.running) {
        swiper.autoplay.stop();
      }
      updateToggle(swiper);
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => {
        swiper.slideToLoop(i);
        const title = tab.textContent ? tab.textContent.trim() : "";
        if (statusEl && title) statusEl.textContent = title;
      });
    });

    if (prevBtn) prevBtn.addEventListener("click", () => swiper.slidePrev());
    if (nextBtn) nextBtn.addEventListener("click", () => swiper.slideNext());
    if (toggle) toggle.addEventListener("click", () => setAutoplay(!autoplay));

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (autoplay && inView && !motion.matches) {
          if (!swiper.autoplay.running) swiper.autoplay.start();
        } else if (swiper.autoplay.running) {
          swiper.autoplay.stop();
        }
        syncHeroSlides(swiper);
      }, { threshold: 0.15 }).observe(heroDeck);
    }

    document.addEventListener("visibilitychange", () => syncHeroSlides(swiper));
    motion.addEventListener("change", () => {
      swiper.params.speed = motion.matches ? 0 : 620;
      if (motion.matches) setAutoplay(false);
    });

    const hud = heroDeck.querySelector(".hero-deck-hud");
    if (hud) hud.hidden = false;
    updateToggle(swiper);
  }

  // 2. Below-the-fold showcase recordings: lazy-load & play only while in viewport
  const showcaseVideos = [...document.querySelectorAll(".showcase-video")];
  if (showcaseVideos.length) {
    const manualPaused = new WeakSet();

    function syncShowcaseVideo(video, visible) {
      if (!visible || document.hidden || motion.matches || manualPaused.has(video)) {
        video.pause();
        return;
      }
      if (!video.hasAttribute("src") && video.dataset.src) {
        video.src = video.dataset.src;
      }
      void video.play().catch(() => {});
    }

    showcaseVideos.forEach((video) => {
      const plate = video.closest(".showcase-plate");
      const btn = plate && plate.querySelector(".showcase-toggle");
      if (!btn) return;
      const updateBtn = () => {
        const paused = manualPaused.has(video);
        btn.dataset.paused = String(paused);
        btn.setAttribute("aria-label", paused ? "Play preview" : "Pause preview");
        btn.title = paused ? "Play preview" : "Pause preview";
      };
      btn.addEventListener("click", () => {
        if (manualPaused.has(video)) {
          manualPaused.delete(video);
          if (!video.hasAttribute("src") && video.dataset.src) video.src = video.dataset.src;
          void video.play().catch(() => {});
        } else {
          manualPaused.add(video);
          video.pause();
        }
        updateBtn();
      });
      updateBtn();
    });

    if ("IntersectionObserver" in window) {
      const visibleSet = new WeakSet();
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          if (entry.isIntersecting) visibleSet.add(video);
          else visibleSet.delete(video);
          syncShowcaseVideo(video, entry.isIntersecting);
        });
      }, { rootMargin: "140px 0px", threshold: 0.15 });

      showcaseVideos.forEach((video) => observer.observe(video));
      document.addEventListener("visibilitychange", () => {
        showcaseVideos.forEach((video) => syncShowcaseVideo(video, visibleSet.has(video)));
      });
      motion.addEventListener("change", () => {
        showcaseVideos.forEach((video) => syncShowcaseVideo(video, visibleSet.has(video)));
      });
    } else if (!motion.matches) {
      showcaseVideos.forEach((video) => syncShowcaseVideo(video, true));
    }
  }
})();
