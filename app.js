(function () {
  const cfg = window.SITE_CONFIG;
  if (!cfg) return;

  // 1. Dynamic CSS Token Hydration (Zero hardcoded colors)
  const root = document.documentElement.style;
  const t = cfg.theme;
  root.setProperty("--color-primary", t.primary);
  root.setProperty("--color-primary-soft", t.primarySoft);
  root.setProperty("--color-accent", t.accent);
  root.setProperty("--color-accent-hover", t.accentHover);
  root.setProperty("--color-accent-soft", t.accentSoft);
  root.setProperty("--color-success", t.success);
  root.setProperty("--color-surface", t.surface);
  root.setProperty("--color-card", t.card);
  root.setProperty("--color-text", t.text);
  root.setProperty("--color-text-muted", t.textMuted);
  root.setProperty("--color-border", t.border);

  // 2. Kinetic Splash Loading Slide
  const splash = document.getElementById("splashScreen");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (splash) {
    if (prefersReduced) {
      splash.classList.add("is-done");
    } else {
      window.setTimeout(() => splash.classList.add("is-done"), 800);
    }
  }

  // 3. Hydrate Brand Metadata
  const textMap = {
    brandName: cfg.brand.name,
    brandShort: `${cfg.brand.shortName} (Empanelled)`,
    tagline: cfg.brand.tagline,
    city: cfg.brand.city,
    empanelmentId: cfg.brand.empanelmentId,
    phoneDisplay: cfg.brand.phoneDisplay,
    serviceAreas: cfg.brand.serviceAreas
  };
  document.querySelectorAll("[data-config]").forEach((el) => {
    const key = el.getAttribute("data-config");
    if (textMap[key]) el.textContent = textMap[key];
  });
  document.querySelectorAll("[data-config-href]").forEach((el) => {
    const key = el.getAttribute("data-config-href");
    if (cfg.brand[key]) el.setAttribute("href", cfg.brand[key]);
  });

  // 4. Scroll Progress Indicator (rAF throttled)
  const scrollProgress = document.getElementById("scrollProgress");
  let scrollTicking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(() => {
          const max = document.documentElement.scrollHeight - window.innerHeight;
          const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
          if (scrollProgress) scrollProgress.style.transform = `scaleX(${pct})`;
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  // 5. 3D Interactive Hero Stage Tilt
  const heroStage = document.getElementById("heroStage");
  const stageCard = document.getElementById("stageCard");
  if (heroStage && stageCard && !prefersReduced) {
    heroStage.addEventListener("pointermove", (e) => {
      const rect = heroStage.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      stageCard.style.setProperty("--rx", `${(-(py - 0.5) * 8).toFixed(2)}deg`);
      stageCard.style.setProperty("--ry", `${((px - 0.5) * 10).toFixed(2)}deg`);
      stageCard.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      stageCard.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    });
    heroStage.addEventListener("pointerleave", () => {
      stageCard.style.setProperty("--rx", "0deg");
      stageCard.style.setProperty("--ry", "0deg");
    });
  }

  // 6. Render Floating Visual Project Cards
  const projectsGrid = document.getElementById("projectsGrid");
  if (projectsGrid && Array.isArray(cfg.projects)) {
    projectsGrid.innerHTML = cfg.projects
      .map(
        (p) => `
      <article class="project-card">
        <div class="project-card__media">
          <img src="${p.image}" alt="${p.title} in ${p.location}" loading="lazy" width="640" height="360" />
        </div>
        <div class="project-card__body">
          <div class="project-card__top">
            <div>
              <h3>${p.title}</h3>
              <span class="project-card__loc">${p.location}</span>
            </div>
            <span class="panel__tag">${p.tag}</span>
          </div>
          <div class="project-card__bill mono">
            <span>${p.beforeBill}</span>
            <span aria-hidden="true">→</span>
            <strong class="text-success">${p.afterBill}</strong>
          </div>
          <span class="project-card__spec">${p.spec}</span>
        </div>
      </article>`
      )
      .join("");
  }

  // 7. Interactive TNPDCL Calculator + Solar Array Visualizer
  const state = { prop: "home", roof: "own", bill: 9000 };
  const billSlider = document.getElementById("billSlider");
  const billValue = document.getElementById("billValue");
  const roofGroup = document.getElementById("roofGroup");
  const calcAlert = document.getElementById("calcAlert");
  const outKw = document.getElementById("outKw");
  const outTierChip = document.getElementById("outTierChip");
  const outRoofArea = document.getElementById("outRoofArea");
  const arrayCells = document.getElementById("arrayCells");
  const outBenefitLabel = document.getElementById("outBenefitLabel");
  const outBenefit = document.getElementById("outBenefit");
  const outNetCost = document.getElementById("outNetCost");
  const outSavings = document.getElementById("outSavings");
  const outPayback = document.getElementById("outPayback");
  const calcWhatsappBtn = document.getElementById("calcWhatsappBtn");
  const mobileWhatsappBtn = document.getElementById("mobileWhatsappBtn");

  // Build 12 visual solar cells
  if (arrayCells) {
    arrayCells.innerHTML = Array.from({ length: 12 }, () => `<span class="array-cell"></span>`).join("");
  }

  const formatINR = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

  function updateCalculator() {
    const biMonthly = state.bill;
    billValue.textContent = formatINR(biMonthly);

    // Update slider gradient fill
    const min = Number(billSlider.min);
    const max = Number(billSlider.max);
    const fillPct = ((biMonthly - min) / (max - min)) * 100;
    billSlider.style.setProperty("--fill", `${fillPct.toFixed(1)}%`);

    const kw = Math.max(1, Math.min(25, Math.round(biMonthly / 3000)));
    outKw.textContent = `${kw} kW`;

    // Roof area & panel count (~2 panels per kW using 540Wp–550Wp DCR modules, ~90 sq.ft/kW)
    const panels = kw * 2;
    const sqft = kw * 90;
    if (outRoofArea) outRoofArea.textContent = `~${sqft} sq. ft. (${panels} Panels)`;

    // Light up solar cells proportionally
    if (arrayCells) {
      const litCount = Math.max(1, Math.min(12, Math.round((kw / 12) * 12)));
      arrayCells.querySelectorAll(".array-cell").forEach((cell, idx) => {
        cell.classList.toggle("is-lit", idx < litCount);
      });
    }

    let waMsg = "";

    if (state.prop === "commercial") {
      roofGroup.style.opacity = "0.45";
      calcAlert.hidden = false;
      calcAlert.textContent =
        "Commercial / C&I connections do not use PM Surya Ghar subsidy. You qualify for 40% Accelerated Depreciation tax savings + 3–4 yr ROI.";
      outTierChip.textContent = "C&I High-Yield";
      outBenefitLabel.textContent = "40% Accel. Depreciation";
      const grossMin = kw * cfg.pricing.commercialPerKwMin;
      const grossMax = kw * cfg.pricing.commercialPerKwMax;
      const taxShield = Math.round(grossMin * 0.12);
      outBenefit.textContent = `~${formatINR(taxShield)} Tax Shield`;
      outNetCost.textContent = `${formatINR(grossMin / 1000)}k – ${formatINR(grossMax / 1000)}k`;
      outPayback.textContent = "3.4 Years";
      const savings25 = (biMonthly * 6 * 25 * 0.85) / 100000;
      outSavings.textContent = `₹${savings25.toFixed(1)} Lakhs`;

      waMsg = `Hi Ragav Solar, my bi-monthly Commercial TNPDCL bill is ${formatINR(biMonthly)}. Your calculator suggested a ${kw} kW C&I system. Please share an ROI & site survey slot.`;
    } else {
      roofGroup.style.opacity = "1";
      let subsidy = 0;
      if (kw === 1) subsidy = 30000;
      else if (kw === 2) subsidy = 60000;
      else subsidy = 78000;

      if (state.roof === "apartment") {
        calcAlert.hidden = false;
        calcAlert.textContent =
          "Individual PM Surya Ghar subsidy requires own roof/terrace rights. For apartments, we quote under Group Housing Society (GHS) common-area rates.";
      } else {
        calcAlert.hidden = true;
      }

      outTierChip.textContent = state.roof === "own" ? "On-Grid DCR" : "GHS / RWA";
      outBenefitLabel.textContent = "PM Surya Ghar Subsidy";
      outBenefit.textContent = state.roof === "own" ? formatINR(subsidy) : "GHS / RWA";

      const grossMin = kw * cfg.pricing.residentialPerKwMin;
      const grossMax = kw * cfg.pricing.residentialPerKwMax;
      const netMin = Math.max(0, grossMin - (state.roof === "own" ? subsidy : 0));
      const netMax = Math.max(0, grossMax - (state.roof === "own" ? subsidy : 0));

      outNetCost.textContent = `₹${Math.round(netMin / 1000)}k – ₹${(netMax / 100000).toFixed(2)}L`;
      outPayback.textContent = "4.2 Years";
      const savings25 = (biMonthly * 6 * 25 * 0.9) / 100000;
      outSavings.textContent = `₹${savings25.toFixed(1)} Lakhs`;

      const roofLabel = state.roof === "own" ? "Own Roof" : "Apartment/RWA";
      waMsg = `Hi Ragav Solar, my bi-monthly TNPDCL bill is ${formatINR(biMonthly)} (${roofLabel}). Your calculator suggested a ${kw} kW system with ${formatINR(subsidy)} subsidy. Please share a site visit slot.`;
    }

    const waUrl = `https://wa.me/${cfg.brand.whatsappNumber}?text=${encodeURIComponent(waMsg)}`;
    calcWhatsappBtn.setAttribute("href", waUrl);
    mobileWhatsappBtn.setAttribute("href", waUrl);
  }

  document.querySelectorAll("[data-prop]").forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-prop]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      btn.closest(".segmented")?.setAttribute("data-index", String(idx));
      state.prop = btn.dataset.prop;
      updateCalculator();
    });
  });

  document.querySelectorAll("[data-roof]").forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-roof]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      btn.closest(".segmented")?.setAttribute("data-index", String(idx));
      state.roof = btn.dataset.roof;
      updateCalculator();
    });
  });

  billSlider.addEventListener("input", (e) => {
    state.bill = Number(e.target.value);
    document.querySelectorAll(".preset-chip").forEach((c) => {
      c.classList.toggle("is-active", Number(c.dataset.presetBill) === state.bill && c.dataset.presetProp === state.prop);
    });
    updateCalculator();
  });

  document.querySelectorAll(".preset-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const targetBill = Number(chip.dataset.presetBill);
      const targetProp = chip.dataset.presetProp;
      state.bill = targetBill;
      state.prop = targetProp;
      billSlider.value = String(targetBill);

      const propBtns = document.querySelectorAll("[data-prop]");
      propBtns.forEach((b, idx) => {
        const match = b.dataset.prop === targetProp;
        b.classList.toggle("is-active", match);
        if (match) b.closest(".segmented")?.setAttribute("data-index", String(idx));
      });

      document.querySelectorAll(".preset-chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      updateCalculator();
    });
  });

  updateCalculator();

  // 8. 3-Question Eligibility Checker
  const answers = { q1: null, q2: null, q3: null };
  const eligResult = document.getElementById("eligResult");

  document.querySelectorAll(".choice-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const q = btn.dataset.q;
      answers[q] = btn.dataset.val;

      document.querySelectorAll(`.choice-btn[data-q="${q}"]`).forEach((b) => b.classList.remove("is-selected"));
      btn.classList.add("is-selected");

      if (answers.q1 && answers.q2 && answers.q3) {
        eligResult.hidden = false;
        const allYes = answers.q1 === "yes" && answers.q2 === "yes" && answers.q3 === "yes";
        eligResult.classList.toggle("is-pass", allYes);

        if (allYes) {
          const waText = encodeURIComponent(
            "Hi Ragav Solar, I passed the 3-question PM Surya Ghar eligibility check (Domestic TNPDCL, shadow-free roof, sanctioned load ready). Please book my free roof survey."
          );
          eligResult.innerHTML = `
            <div>
              <strong class="text-success">✓ Eligible for up to ₹78,000 Central Subsidy</strong>
              <p style="margin:0.25rem 0 0;font-size:0.88rem;">Your roof &amp; TNPDCL connection qualify for fast-track net-metering.</p>
            </div>
            <a href="https://wa.me/${cfg.brand.whatsappNumber}?text=${waText}" target="_blank" rel="noopener" class="btn btn--accent btn--sm">Book Free Roof Survey</a>`;
        } else {
          eligResult.innerHTML = `
            <div>
              <strong>Partial / Custom Engineering Assessment</strong>
              <p style="margin:0.25rem 0 0;font-size:0.88rem;">If your sanctioned load is lower than your desired kW, Ragav Solar can handle the TNPDCL load enhancement or quote a Commercial/Hybrid system.</p>
            </div>
            <a href="${cfg.brand.phoneHref}" class="btn btn--outline btn--sm">Speak to Engineer</a>`;
        }
      }
    });
  });

  // 9. Scroll-Driven Reveal Observer
  const reveals = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !prefersReduced) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }
})();
