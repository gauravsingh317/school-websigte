const nav = document.getElementById("nav");
const hamburger = document.getElementById("hamburger");
const topbar = document.querySelector(".topbar");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isGalleryPage = document.body?.classList.contains("gallery-page");

function setNavOpen(isOpen) {
  nav?.classList.toggle("open", isOpen);
  hamburger?.classList.toggle("is-open", isOpen);
  hamburger?.setAttribute("aria-expanded", String(isOpen));
}

hamburger?.addEventListener("click", () => {
  setNavOpen(!nav?.classList.contains("open"));
});

nav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setNavOpen(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setNavOpen(false);
});

function updateTopbarState() {
  topbar?.classList.toggle("scrolled", window.scrollY > 14);
}

updateTopbarState();
window.addEventListener("scroll", updateTopbarState, { passive: true });

const revealEls = Array.from(document.querySelectorAll(
  ".section, .section__title, .card, .about__text, .leader, .gallery-card, .gallery-page-header, .gallery-tile, .hero__card, .hero__text, .acad-preview-card, .astat-card, .contact__form, .contact__info, .quick-stats > div"
));

revealEls.forEach((el, index) => {
  el.classList.add("reveal");
  el.style.setProperty("--reveal-delay", `${Math.min(index % 6, 5) * 70}ms`);

  if (el.classList.contains("hero__text") || el.classList.contains("about__text")) {
    el.classList.add("reveal-left");
  } else if (el.classList.contains("hero__card") || el.classList.contains("leader")) {
    el.classList.add("reveal-right");
  } else if (el.classList.contains("gallery-card") || el.classList.contains("acad-preview-card") || el.classList.contains("gallery-tile")) {
    el.classList.add("reveal-scale");
  }
});

if (isGalleryPage || reduceMotion) {
  requestAnimationFrame(() => {
    revealEls.forEach((el) => el.classList.add("show"));
  });
} else if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("show");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.16, rootMargin: "0px 0px -7% 0px" });

  revealEls.forEach((el) => observer.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("show"));
}

const interactiveBoxes = Array.from(document.querySelectorAll(
  ".card, .hero__card, .about__text, .leader, .highlight, .facility, .gallery-card, .gallery-tile, .gallery-page-header, .auth__panel, .acad-preview-card, .astat-card, .quick-stats > div, .map-preview"
));

interactiveBoxes.forEach((box) => {
  box.classList.add("interactive-box");

  box.addEventListener("pointerenter", () => box.classList.add("is-hovered"));
  box.addEventListener("pointerleave", () => {
    box.classList.remove("is-hovered");
    box.style.removeProperty("--tilt-x");
    box.style.removeProperty("--tilt-y");
  });

  if (!reduceMotion) {
    box.addEventListener("pointermove", (event) => {
      const rect = box.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      box.style.setProperty("--tilt-x", `${(-y * 4).toFixed(2)}deg`);
      box.style.setProperty("--tilt-y", `${(x * 5).toFixed(2)}deg`);
    });
  }
});

document.querySelectorAll(".section__title h2, .gallery-page-header h1, .hero h1").forEach((heading) => {
  heading.classList.add("interactive-heading");
});

document.querySelectorAll(".lead, .section__lead, .gallery-page-header p, .tagline").forEach((text) => {
  text.classList.add("interactive-subtitle");
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const href = link.getAttribute("href");
    if (!href || href === "#") return;

    const target = document.querySelector(href);
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });
});

const slider = document.querySelector(".hero-slider");
const slides = Array.from(document.querySelectorAll(".hero-slider img"));
const nextBtn = document.querySelector(".slider-btn.next");
const prevBtn = document.querySelector(".slider-btn.prev");
const slideInterval = 5800;
let slideIndex = Math.max(0, slides.findIndex((slide) => slide.classList.contains("active")));
let slideTimer = null;

function createSliderControls() {
  if (!slider || slides.length < 2) return { dots: [], progressBar: null };

  const dotsWrap = document.createElement("div");
  dotsWrap.className = "slider-dots";
  dotsWrap.setAttribute("aria-label", "Choose slide");

  const dots = slides.map((_, index) => {
    const dot = document.createElement("button");
    dot.className = "slider-dot";
    dot.type = "button";
    dot.setAttribute("aria-label", `Go to slide ${index + 1}`);
    dot.addEventListener("click", () => showSlide(index, index > slideIndex ? 1 : -1, true));
    dotsWrap.appendChild(dot);
    return dot;
  });

  const progress = document.createElement("div");
  progress.className = "slider-progress";
  progress.setAttribute("aria-hidden", "true");
  const progressBar = document.createElement("span");
  progress.appendChild(progressBar);

  slider.append(dotsWrap, progress);
  return { dots, progressBar };
}

const { dots: sliderDots, progressBar } = createSliderControls();

function updateSliderDots() {
  sliderDots.forEach((dot, index) => {
    dot.classList.toggle("active", index === slideIndex);
  });
}

function restartProgress() {
  if (!progressBar || reduceMotion) return;
  progressBar.style.animation = "none";
  progressBar.offsetHeight;
  progressBar.style.animation = "";
}

function showSlide(nextIndex, direction = 1, manual = false) {
  if (!slides.length || nextIndex === slideIndex) return;

  const incoming = slides[nextIndex];
  const outgoing = slides[slideIndex];
  incoming.classList.remove("from-left", "from-right");
  incoming.classList.add(direction > 0 ? "from-right" : "from-left");
  incoming.offsetHeight;

  outgoing?.classList.remove("active");
  incoming.classList.add("active");

  requestAnimationFrame(() => {
    incoming.classList.remove("from-left", "from-right");
  });

  slideIndex = nextIndex;
  updateSliderDots();
  restartProgress();

  if (manual) startSlider();
}

function nextSlide(manual = false) {
  showSlide((slideIndex + 1) % slides.length, 1, manual);
}

function prevSlide(manual = false) {
  showSlide((slideIndex - 1 + slides.length) % slides.length, -1, manual);
}

function stopSlider() {
  window.clearInterval(slideTimer);
  slideTimer = null;
}

function startSlider() {
  stopSlider();
  if (slides.length < 2 || reduceMotion || document.hidden) return;
  slideTimer = window.setInterval(() => nextSlide(false), slideInterval);
}

if (slides.length) {
  updateSliderDots();
  restartProgress();
  startSlider();

  nextBtn?.addEventListener("click", () => nextSlide(true));
  prevBtn?.addEventListener("click", () => prevSlide(true));

  slider?.addEventListener("pointerenter", () => {
    slider.classList.add("is-paused");
    stopSlider();
  });

  slider?.addEventListener("pointerleave", () => {
    slider.classList.remove("is-paused");
    startSlider();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopSlider();
    } else {
      startSlider();
    }
  });
}

const numberCards = Array.from(document.querySelectorAll(".astat-number"));

function animateNumber(el) {
  const raw = el.textContent.trim();
  const target = parseInt(raw.replace(/\D/g, ""), 10);
  if (!Number.isFinite(target)) return;

  const suffix = raw.replace(/[0-9]/g, "");
  const duration = reduceMotion ? 1 : 1100;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = `${Math.round(target * eased)}${suffix}`;
    if (progress < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

if ("IntersectionObserver" in window) {
  const numberObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateNumber(entry.target);
      numberObserver.unobserve(entry.target);
    });
  }, { threshold: 0.45 });

  numberCards.forEach((el) => numberObserver.observe(el));
} else {
  numberCards.forEach(animateNumber);
}

document.querySelector(".contact__form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  alert("Thank you. The school team will contact you soon.");
});
