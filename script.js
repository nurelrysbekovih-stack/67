/**
 * FREE FIRE LANDING PAGE — script.js
 * Чистый JavaScript без сторонних библиотек.
 * Содержит:
 *  1. Canvas-анимация огня и частиц (Hero)
 *  2. Навигация + мобильное меню
 *  3. Таймер обратного отсчёта
 *  4. Анимированный счётчик игроков онлайн
 *  5. Слайдер галереи с автопереключением
 *  6. Scroll Reveal (IntersectionObserver)
 *  7. Анимация полосок статистики
 *  8. Счётчики цифр (stats section)
 *  9. Генерация canvas-изображений для слайдов
 * 10. Кнопка "Наверх"
 */

/* ─── 1. CANVAS — ОГОНЬ И ЧАСТИЦЫ ───────────────────────── */
(function initFireCanvas() {
  const canvas = document.getElementById("fireCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  /** Подогнать размер канваса под экран */
  function resizeCanvas() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  /* ── Класс частицы огня / дыма / искры ── */
  class Particle {
    constructor(type) {
      this.type = type; // 'fire' | 'ember' | 'spark'
      this.reset();
    }

    reset() {
      const w = canvas.width;
      const h = canvas.height;

      if (this.type === "fire") {
        // Огонь поднимается снизу центра
        this.x = w * 0.5 + (Math.random() - 0.5) * w * 0.7;
        this.y = h + 10;
        this.vx = (Math.random() - 0.5) * 1.5;
        this.vy = -(Math.random() * 3 + 2);
        this.radius = Math.random() * 36 + 14;
        this.life = 1;
        this.decay = Math.random() * 0.008 + 0.005;
        // Цвет от жёлтого → оранжевого → красного
        this.hue = Math.random() * 40 + 10; // 10–50°
        this.sat = 100;
        this.lit = Math.random() * 20 + 45;
      } else if (this.type === "ember") {
        // Маленькие угольки летят вверх
        this.x = w * 0.5 + (Math.random() - 0.5) * w * 0.5;
        this.y = h * 0.8 + Math.random() * h * 0.2;
        this.vx = (Math.random() - 0.5) * 3;
        this.vy = -(Math.random() * 5 + 2);
        this.radius = Math.random() * 4 + 1;
        this.life = 1;
        this.decay = Math.random() * 0.012 + 0.007;
        this.hue = Math.random() * 30 + 20;
        this.twinkle = Math.random() * Math.PI * 2;
      } else {
        // Быстрые искры
        this.x = w * 0.5 + (Math.random() - 0.5) * w * 0.4;
        this.y = h * 0.7 + Math.random() * h * 0.2;
        this.vx = (Math.random() - 0.5) * 6;
        this.vy = -(Math.random() * 8 + 4);
        this.radius = Math.random() * 2 + 0.5;
        this.life = 1;
        this.decay = Math.random() * 0.025 + 0.015;
        this.hue = 40;
      }
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.life -= this.decay;

      if (this.type === "fire") {
        // Огонь остывает (смещение hue к красному) и сужается
        this.hue = Math.max(0, this.hue - 0.3);
        this.radius *= 0.992;
        this.vx += (Math.random() - 0.5) * 0.4; // небольшая турбулентность
      } else if (this.type === "ember") {
        this.vx *= 0.99;
        this.vy *= 0.995;
        this.twinkle += 0.12;
      } else {
        this.vy += 0.08; // гравитация для искр
        this.vx *= 0.98;
      }

      if (this.life <= 0 || this.y < -50) this.reset();
    }

    draw() {
      ctx.save();
      if (this.type === "fire") {
        const gradient = ctx.createRadialGradient(
          this.x,
          this.y,
          0,
          this.x,
          this.y,
          this.radius,
        );
        const alpha = Math.min(this.life, 0.85);
        gradient.addColorStop(
          0,
          `hsla(${this.hue}, ${this.sat}%, ${this.lit}%, ${alpha})`,
        );
        gradient.addColorStop(
          0.4,
          `hsla(${this.hue - 10}, ${this.sat}%, ${this.lit - 15}%, ${alpha * 0.7})`,
        );
        gradient.addColorStop(
          1,
          `hsla(${this.hue - 20}, ${this.sat}%, ${this.lit - 30}%, 0)`,
        );
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (this.type === "ember") {
        const twinkleAlpha = (Math.sin(this.twinkle) * 0.3 + 0.7) * this.life;
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = `hsla(${this.hue}, 100%, 75%, ${twinkleAlpha})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = `hsl(${this.hue}, 100%, 60%)`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = `rgba(255, 200, 60, ${this.life * 0.9})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  /* Создаём частицы */
  const particles = [];
  for (let i = 0; i < 80; i++) particles.push(new Particle("fire"));
  for (let i = 0; i < 50; i++) particles.push(new Particle("ember"));
  for (let i = 0; i < 30; i++) particles.push(new Particle("spark"));

  /* Рандомизируем начальные позиции жизни */
  particles.forEach((p) => {
    p.life = Math.random();
  });

  /* Анимационный цикл */
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.update();
      p.draw();
    });
    requestAnimationFrame(animate);
  }
  animate();
})();

/* ─── 2. НАВИГАЦИЯ ────────────────────────────────────────── */
(function initNav() {
  const navbar = document.getElementById("navbar");
  const burger = document.getElementById("burger");
  const navLinks = document.getElementById("navLinks");

  // Полупрозрачный фон при скролле
  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 60);
    // Кнопка "наверх"
    document
      .getElementById("backToTop")
      .classList.toggle("visible", window.scrollY > 400);
  });

  // Бургер-меню
  burger.addEventListener("click", () => {
    burger.classList.toggle("open");
    navLinks.classList.toggle("open");
  });

  // Закрыть меню при клике на ссылку
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      burger.classList.remove("open");
      navLinks.classList.remove("open");
    });
  });

  // Активная ссылка по секции (IntersectionObserver)
  const sections = document.querySelectorAll("section[id]");
  const navAnchors = document.querySelectorAll(".nav-link");
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navAnchors.forEach((a) => a.classList.remove("active"));
          const active = document.querySelector(
            `.nav-link[href="#${entry.target.id}"]`,
          );
          if (active) active.classList.add("active");
        }
      });
    },
    { threshold: 0.4 },
  );
  sections.forEach((s) => sectionObserver.observe(s));
})();

/* ─── 3. ТАЙМЕР ОБРАТНОГО ОТСЧЁТА ────────────────────────── */
(function initCountdown() {
  // Устанавливаем дату события: через 14 дней от текущей
  const eventDate = new Date();
  eventDate.setDate(eventDate.getDate() + 14);
  eventDate.setHours(18, 0, 0, 0);

  const els = {
    days: document.getElementById("cd-days"),
    hours: document.getElementById("cd-hours"),
    minutes: document.getElementById("cd-minutes"),
    seconds: document.getElementById("cd-seconds"),
  };

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function updateCountdown() {
    const diff = eventDate - Date.now();
    if (diff <= 0) {
      Object.values(els).forEach((el) => (el.textContent = "00"));
      return;
    }
    const total_seconds = Math.floor(diff / 1000);
    els.days.textContent = pad(Math.floor(total_seconds / 86400));
    els.hours.textContent = pad(Math.floor((total_seconds % 86400) / 3600));
    els.minutes.textContent = pad(Math.floor((total_seconds % 3600) / 60));
    els.seconds.textContent = pad(total_seconds % 60);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
})();

/* ─── 4. СЧЁТЧИК ИГРОКОВ ОНЛАЙН ──────────────────────────── */
(function initPlayerCounter() {
  const el = document.getElementById("playerCount");
  if (!el) return;

  // Базовое число + случайные колебания
  let current = 248_000 + Math.floor(Math.random() * 12_000);

  function formatNum(n) {
    return n.toLocaleString("ru-RU"); // формат: 248 000
  }

  function tick() {
    // Колебания ±50–200 каждую секунду
    const delta = Math.floor((Math.random() - 0.48) * 250);
    current = Math.max(200_000, current + delta);
    el.textContent = formatNum(current);
  }

  // Анимированный старт: нарастание от 0 до current
  let startVal = 0;
  const target = current;
  const duration = 2000;
  const startTime = performance.now();

  function animateUp(timestamp) {
    const elapsed = timestamp - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // ease-out-expo
    const eased = 1 - Math.pow(1 - progress, 4);
    startVal = Math.floor(eased * target);
    el.textContent = formatNum(startVal);
    if (progress < 1) requestAnimationFrame(animateUp);
    else setInterval(tick, 1500);
  }
  requestAnimationFrame(animateUp);
})();

/* ─── 5. SLIDER ГАЛЕРЕИ ───────────────────────────────────── */
(function initSlider() {
  const slides = document.querySelectorAll(".slide");
  const dotsEl = document.getElementById("sliderDots");
  const prevBtn = document.getElementById("sliderPrev");
  const nextBtn = document.getElementById("sliderNext");
  if (!slides.length) return;

  let current = 0;
  let timer;

  /* Создаём точки */
  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.className = "dot" + (i === 0 ? " active" : "");
    dot.setAttribute("aria-label", `Слайд ${i + 1}`);
    dot.addEventListener("click", () => goTo(i));
    dotsEl.appendChild(dot);
  });

  function getDots() {
    return dotsEl.querySelectorAll(".dot");
  }

  function goTo(idx) {
    slides[current].classList.remove("active");
    getDots()[current].classList.remove("active");
    current = (idx + slides.length) % slides.length;
    slides[current].classList.add("active");
    getDots()[current].classList.add("active");
    resetTimer();
  }

  function next() {
    goTo(current + 1);
  }
  function prev() {
    goTo(current - 1);
  }

  function resetTimer() {
    clearInterval(timer);
    timer = setInterval(next, 4500);
  }

  prevBtn.addEventListener("click", prev);
  nextBtn.addEventListener("click", next);

  // Свайп на мобильном
  let touchStartX = 0;
  const wrapper = document.querySelector(".slider-wrapper");
  wrapper.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].clientX;
    },
    { passive: true },
  );
  wrapper.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) dx > 0 ? prev() : next();
  });

  resetTimer();
})();

/* ─── 6. SCROLL REVEAL (IntersectionObserver) ────────────── */
(function initScrollReveal() {
  // Помечаем элементы классом reveal
  const targets = [
    ".char-card",
    ".weapon-card",
    ".mode-card",
    ".stat-item",
    ".time-block",
    ".countdown-label",
    ".countdown-event",
    ".section-header",
  ];
  targets.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add("reveal");
      // Добавляем задержку в зависимости от индекса в группе
      const delay = Math.min(i, 4);
      if (delay > 0) el.classList.add(`reveal-delay-${delay}`);
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target); // однократно
        }
      });
    },
    { threshold: 0.12 },
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
})();

/* ─── 7. АНИМАЦИЯ ПОЛОСОК СТАТОВ ─────────────────────────── */
(function initStatBars() {
  // Запускаем анимацию width когда карточка персонажа / оружия появляется
  const barObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target
            .querySelectorAll(".stat-fill, .ws-fill")
            .forEach((bar) => {
              const targetW = bar.style.getPropertyValue("--w");
              // Небольшая задержка перед стартом
              setTimeout(() => {
                bar.style.width = targetW;
              }, 200);
            });
          barObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 },
  );

  document
    .querySelectorAll(".char-card, .weapon-card")
    .forEach((el) => barObserver.observe(el));
})();

/* ─── 8. АНИМИРОВАННЫЕ СЧЁТЧИКИ ЦИФР (stats section) ────── */
(function initStatCounters() {
  const statItems = document.querySelectorAll(".stat-item[data-target]");

  function animateCounter(el, target) {
    const numEl = el.querySelector(".stat-number");
    const duration = 2000;
    const start = performance.now();

    // Форматируем красиво: 1 000 000 000 → "1 млрд" и т.д.
    function formatValue(val, max) {
      if (max >= 1_000_000_000)
        return Math.floor((val / 1_000_000_000) * 10) / 10 + " млрд";
      if (max >= 1_000_000) return Math.floor(val / 1_000_000) + " млн";
      return val;
    }

    function step(timestamp) {
      const elapsed = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);
      numEl.textContent = formatValue(current, target);
      if (progress < 1) requestAnimationFrame(step);
      else numEl.textContent = formatValue(target, target);
    }
    requestAnimationFrame(step);
  }

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const target = parseInt(entry.target.dataset.target, 10);
          animateCounter(entry.target, target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 },
  );

  statItems.forEach((el) => counterObserver.observe(el));
})();

/* ─── 9. CANVAS-ИЗОБРАЖЕНИЯ ДЛЯ СЛАЙДОВ ─────────────────── */
(function drawSlideCanvases() {
  /**
   * Рисуем игровые сцены на канвасах слайдов.
   * Каждая сцена — уникальная цветовая атмосфера.
   */

  const scenes = [
    // 0: Остров Бермуда — тропические закаты, оранжевый
    function (ctx, w, h) {
      // Небо
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.6);
      sky.addColorStop(0, "#1a0a00");
      sky.addColorStop(0.5, "#3d1500");
      sky.addColorStop(1, "#8b3a00");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Горизонт
      const horizon = ctx.createLinearGradient(0, h * 0.55, 0, h);
      horizon.addColorStop(0, "#1a0800");
      horizon.addColorStop(1, "#050200");
      ctx.fillStyle = horizon;
      ctx.fillRect(0, h * 0.55, w, h);

      // Солнце на закате
      const sunGrad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.52,
        0,
        w * 0.5,
        h * 0.52,
        90,
      );
      sunGrad.addColorStop(0, "rgba(255,200,60,0.9)");
      sunGrad.addColorStop(0.4, "rgba(255,100,0,0.7)");
      sunGrad.addColorStop(1, "rgba(255,50,0,0)");
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.52, 90, 0, Math.PI * 2);
      ctx.fill();

      // Отражение на воде
      ctx.fillStyle = "rgba(255,100,0,0.15)";
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.72, 180, 40, 0, 0, Math.PI * 2);
      ctx.fill();

      // Силуэты пальм
      drawPalmTree(ctx, w * 0.12, h * 0.8, 120, "#0a0300");
      drawPalmTree(ctx, w * 0.85, h * 0.75, 140, "#0a0300");
      drawPalmTree(ctx, w * 0.75, h * 0.82, 90, "#080200");

      // Земля
      ctx.fillStyle = "#0a0300";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.82);
      ctx.bezierCurveTo(w * 0.25, h * 0.78, w * 0.75, h * 0.8, w, h * 0.75);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();

      // Звёзды
      for (let i = 0; i < 80; i++) {
        const sx = Math.random() * w;
        const sy = Math.random() * h * 0.4;
        const sr = Math.random() * 1.5 + 0.3;
        ctx.fillStyle = `rgba(255,220,150,${Math.random() * 0.6 + 0.2})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Оверлей с надписью UI
      drawGameUI(ctx, w, h, "#ff6b00", "ОСТРОВ БЕРМУДА");
    },

    // 1: Ночной Кипрос — фиолетово-синий
    function (ctx, w, h) {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#050010");
      sky.addColorStop(0.4, "#100025");
      sky.addColorStop(1, "#050008");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Луна
      const moonGrad = ctx.createRadialGradient(
        w * 0.75,
        h * 0.2,
        0,
        w * 0.75,
        h * 0.2,
        55,
      );
      moonGrad.addColorStop(0, "rgba(200,180,255,0.95)");
      moonGrad.addColorStop(0.5, "rgba(140,100,255,0.5)");
      moonGrad.addColorStop(1, "rgba(80,0,200,0)");
      ctx.fillStyle = moonGrad;
      ctx.beginPath();
      ctx.arc(w * 0.75, h * 0.2, 55, 0, Math.PI * 2);
      ctx.fill();

      // Скалы / руины силуэты
      ctx.fillStyle = "#080015";
      // Скала 1
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.55);
      ctx.lineTo(w * 0.15, h * 0.35);
      ctx.lineTo(w * 0.28, h * 0.55);
      ctx.lineTo(w * 0.28, h);
      ctx.fill();
      // Скала 2
      ctx.beginPath();
      ctx.moveTo(w * 0.55, h);
      ctx.lineTo(w * 0.55, h * 0.45);
      ctx.lineTo(w * 0.65, h * 0.28);
      ctx.lineTo(w * 0.78, h * 0.42);
      ctx.lineTo(w * 0.78, h);
      ctx.fill();

      // Туман
      const fog = ctx.createLinearGradient(0, h * 0.6, 0, h);
      fog.addColorStop(0, "rgba(60,0,120,0)");
      fog.addColorStop(1, "rgba(30,0,60,0.5)");
      ctx.fillStyle = fog;
      ctx.fillRect(0, h * 0.6, w, h * 0.4);

      // Звёзды + туманность
      for (let i = 0; i < 120; i++) {
        const sx = Math.random() * w;
        const sy = Math.random() * h * 0.5;
        const sr = Math.random() * 2 + 0.3;
        ctx.fillStyle = `rgba(180,150,255,${Math.random() * 0.7 + 0.2})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      drawGameUI(ctx, w, h, "#9b59b6", "КИПРОС");
    },

    // 2: Вершина Пик — снег и лёд, синий
    function (ctx, w, h) {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#001030");
      sky.addColorStop(0.5, "#002060");
      sky.addColorStop(1, "#001428");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Северное сияние
      for (let i = 0; i < 3; i++) {
        const auroraGrad = ctx.createLinearGradient(0, 0, 0, h * 0.5);
        auroraGrad.addColorStop(0, "rgba(0,255,150,0)");
        auroraGrad.addColorStop(
          0.5,
          `rgba(0,${180 + i * 30},${100 + i * 40},0.15)`,
        );
        auroraGrad.addColorStop(1, "rgba(0,100,200,0)");
        ctx.fillStyle = auroraGrad;
        ctx.save();
        ctx.translate(w * (0.2 + i * 0.3), 0);
        ctx.scale(1, 1);
        ctx.fillRect(-w * 0.15, 0, w * 0.3, h * 0.6);
        ctx.restore();
      }

      // Горные пики
      const mountains = [
        [0.1, 0.7, 0.3, 0.25],
        [0.25, 0.8, 0.5, 0.2],
        [0.45, 0.75, 0.65, 0.15],
        [0.6, 0.8, 0.85, 0.22],
        [0.8, 0.75, 1.0, 0.3],
      ];
      mountains.forEach(([x1, y1, x2, y2]) => {
        ctx.fillStyle = "#001830";
        ctx.beginPath();
        ctx.moveTo(w * x1, h);
        ctx.lineTo(w * ((x1 + x2) / 2), h * y2);
        ctx.lineTo(w * x2, h);
        ctx.fill();
        // Снег на вершинах
        ctx.fillStyle = "rgba(180,220,255,0.7)";
        ctx.beginPath();
        const px = w * ((x1 + x2) / 2);
        const py = h * y2;
        ctx.moveTo(px, py);
        ctx.lineTo(px - w * 0.04, py + h * 0.07);
        ctx.lineTo(px + w * 0.04, py + h * 0.07);
        ctx.fill();
      });

      // Снежинки
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = `rgba(200,230,255,${Math.random() * 0.6 + 0.2})`;
        ctx.beginPath();
        ctx.arc(
          Math.random() * w,
          Math.random() * h,
          Math.random() * 3 + 0.5,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }

      drawGameUI(ctx, w, h, "#4299e1", "ВЕРШИНА ПИК");
    },

    // 3: Завод смерти — тёмно-промышленный, красный
    function (ctx, w, h) {
      ctx.fillStyle = "#050000";
      ctx.fillRect(0, 0, w, h);

      // Дымоходы
      const drawChimney = (x) => {
        ctx.fillStyle = "#0a0000";
        ctx.fillRect(x, h * 0.3, w * 0.05, h * 0.5);
        // Дым из трубы
        const smokeGrad = ctx.createRadialGradient(
          x + w * 0.025,
          h * 0.28,
          5,
          x + w * 0.025,
          h * 0.28,
          60,
        );
        smokeGrad.addColorStop(0, "rgba(80,0,0,0.5)");
        smokeGrad.addColorStop(1, "rgba(20,0,0,0)");
        ctx.fillStyle = smokeGrad;
        ctx.beginPath();
        ctx.arc(x + w * 0.025, h * 0.28, 60, 0, Math.PI * 2);
        ctx.fill();
        // Красное свечение сверху трубы
        const glowGrad = ctx.createRadialGradient(
          x + w * 0.025,
          h * 0.3,
          0,
          x + w * 0.025,
          h * 0.3,
          20,
        );
        glowGrad.addColorStop(0, "rgba(255,50,0,0.8)");
        glowGrad.addColorStop(1, "rgba(255,50,0,0)");
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(x + w * 0.025, h * 0.3, 20, 0, Math.PI * 2);
        ctx.fill();
      };

      drawChimney(w * 0.1);
      drawChimney(w * 0.3);
      drawChimney(w * 0.6);
      drawChimney(w * 0.82);

      // Промышленные здания
      const buildings = [
        [0, 0.55, 0.2, 0.45],
        [0.18, 0.45, 0.38, 0.55],
        [0.38, 0.5, 0.58, 0.5],
        [0.56, 0.42, 0.78, 0.58],
        [0.76, 0.48, 1.0, 0.52],
      ];
      buildings.forEach(([x1, y1, x2, y2]) => {
        ctx.fillStyle = "#0d0000";
        ctx.fillRect(w * x1, h * y1, w * (x2 - x1), h);
        // Окна с красным светом
        for (let wi = 0; wi < 3; wi++) {
          for (let hi2 = 0; hi2 < 2; hi2++) {
            if (Math.random() > 0.4) {
              ctx.fillStyle = `rgba(255,${Math.floor(Math.random() * 30)},0,${Math.random() * 0.5 + 0.3})`;
              const wx = w * x1 + (wi + 0.5) * ((w * (x2 - x1)) / 3.5) + 10;
              const wy = h * y1 + (hi2 + 0.5) * 45 + 20;
              ctx.fillRect(wx, wy, 14, 10);
            }
          }
        }
      });

      // Земля
      ctx.fillStyle = "#080000";
      ctx.fillRect(0, h * 0.78, w, h * 0.22);

      // Красное зарево на горизонте
      const glowHorizon = ctx.createLinearGradient(0, h * 0.5, 0, h * 0.7);
      glowHorizon.addColorStop(0, "rgba(200,0,0,0)");
      glowHorizon.addColorStop(0.5, "rgba(150,10,0,0.25)");
      glowHorizon.addColorStop(1, "rgba(100,0,0,0)");
      ctx.fillStyle = glowHorizon;
      ctx.fillRect(0, h * 0.5, w, h * 0.2);

      drawGameUI(ctx, w, h, "#ff4500", "ЗАВОД СМЕРТИ");
    },
  ];

  /* ── Вспомогательные функции рисования ── */

  /** Рисует пальму */
  function drawPalmTree(ctx, x, y, height, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(
      x + 10,
      y - height * 0.5,
      x - 5,
      y - height * 0.8,
      x,
      y - height,
    );
    ctx.stroke();
    // Листья
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y - height);
      ctx.bezierCurveTo(
        x + Math.cos(angle) * 40,
        y - height + Math.sin(angle) * 20,
        x + Math.cos(angle) * 70,
        y - height + 30,
        x + Math.cos(angle) * 80,
        y - height + 40,
      );
      ctx.stroke();
    }
  }

  /** Рисует игровой HUD-оверлей на слайде */
  function drawGameUI(ctx, w, h, color, mapName) {
    // Тёмный нижний градиент
    const bottom = ctx.createLinearGradient(0, h * 0.7, 0, h);
    bottom.addColorStop(0, "rgba(0,0,0,0)");
    bottom.addColorStop(1, "rgba(0,0,0,0.6)");
    ctx.fillStyle = bottom;
    ctx.fillRect(0, h * 0.7, w, h * 0.3);

    // Угловые декоры (HUD-стиль)
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.6;

    const s = 24; // размер угла
    const m = 16; // отступ
    [
      [m, m],
      [w - m - s, m],
      [m, h - m - s],
      [w - m - s, h - m - s],
    ].forEach(([cx, cy], idx) => {
      ctx.beginPath();
      if (idx === 0) {
        ctx.moveTo(cx + s, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + s);
      }
      if (idx === 1) {
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + s, cy);
        ctx.lineTo(cx + s, cy + s);
      }
      if (idx === 2) {
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx, cy + s);
        ctx.lineTo(cx + s, cy + s);
      }
      if (idx === 3) {
        ctx.moveTo(cx + s, cy);
        ctx.lineTo(cx + s, cy + s);
        ctx.lineTo(cx, cy + s);
      }
      ctx.stroke();
    });

    ctx.globalAlpha = 1;

    // Название карты
    ctx.font = `bold 18px 'Rajdhani', sans-serif`;
    ctx.fillStyle = `rgba(${hexToRgb(color)},0.85)`;
    ctx.letterSpacing = "3px";
    ctx.fillText("КАРТА: " + mapName, 26, h - 24);

    // Мини статус
    ctx.font = "13px Inter, sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.fillText("FREE FIRE — Battle Royale", w - 220, h - 24);
  }

  /** Конвертирует hex-цвет в строку R,G,B */
  function hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `${r},${g},${b}`;
  }

  /* Рисуем сцены */
  scenes.forEach((drawFn, i) => {
    const canvas = document.getElementById(`slide${i}`);
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    drawFn(ctx, w, h);
  });
})();

/* ─── 10. КНОПКА "НАВЕРХ" ────────────────────────────────── */
document.getElementById("backToTop")?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ─── КНОПКА PLAY — ЭФФЕКТ КЛИКА ────────────────────────── */
document.getElementById("btnPlay")?.addEventListener("click", function (e) {
  // Ripple-эффект при клике
  const ripple = document.createElement("span");
  ripple.style.cssText = `
    position:absolute; border-radius:50%;
    background:rgba(255,255,255,0.4);
    transform:scale(0); animation:rippleAnim 0.6s linear;
    pointer-events:none;
  `;
  const rect = this.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 2;
  ripple.style.width = ripple.style.height = size + "px";
  ripple.style.left = e.clientX - rect.left - size / 2 + "px";
  ripple.style.top = e.clientY - rect.top - size / 2 + "px";
  this.appendChild(ripple);

  // CSS для анимации
  if (!document.getElementById("rippleStyle")) {
    const style = document.createElement("style");
    style.id = "rippleStyle";
    style.textContent = `
      @keyframes rippleAnim {
        to { transform: scale(1); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }

  setTimeout(() => ripple.remove(), 700);
});

/* ─── ПЛАВНОЕ СКРЫТИЕ СТРАНИЦЫ ПРИ ЗАГРУЗКЕ ─────────────── */
window.addEventListener("load", () => {
  document.body.style.opacity = "0";
  document.body.style.transition = "opacity 0.5s ease";
  requestAnimationFrame(() => {
    document.body.style.opacity = "1";
  });
});
