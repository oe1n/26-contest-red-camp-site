/* ========================================
   레드 캠페이너스 — main.js
   ======================================== */
(function () {
  "use strict";

  /* ---------- Mobile nav toggle ---------- */
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      const open = header.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    header.querySelectorAll(".nav a").forEach(function (a) {
      a.addEventListener("click", function () {
        header.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Count-up animation ---------- */
  function animateCount(el) {
    const target = parseFloat(el.getAttribute("data-count")) || 0;
    const suffix = el.getAttribute("data-suffix") || "";
    const duration = 1400;
    const start = performance.now();
    function frame(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const value = Math.round(target * eased);
      el.innerHTML = suffix ? value + "<span>" + suffix + "</span>" : String(value);
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Scroll reveal + trigger counters ---------- */
  const revealTargets = document.querySelectorAll(
    ".card, .step, .event, .stat, .type-col, .section-head, .locate, .faq-item"
  );
  revealTargets.forEach(function (el) { el.classList.add("reveal"); });

  const counted = new WeakSet();
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        entry.target.querySelectorAll("[data-count]").forEach(function (c) {
          if (!counted.has(c)) { counted.add(c); animateCount(c); }
        });
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -40px 0px" });
    revealTargets.forEach(function (el) { io.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add("is-visible"); });
    document.querySelectorAll("[data-count]").forEach(animateCount);
  }

  /* Hero drop counter (runs immediately) */
  const heroDrop = document.querySelector(".drop-count[data-count]");
  if (heroDrop) animateCount(heroDrop);

  /* ---------- Blood type compatibility ---------- */
  // Red cell compatibility (donate to / receive from)
  const compatibility = {
    "O-":  { give: ["O-","O+","A-","A+","B-","B+","AB-","AB+"], receive: ["O-"] },
    "O+":  { give: ["O+","A+","B+","AB+"], receive: ["O-","O+"] },
    "A-":  { give: ["A-","A+","AB-","AB+"], receive: ["O-","A-"] },
    "A+":  { give: ["A+","AB+"], receive: ["O-","O+","A-","A+"] },
    "B-":  { give: ["B-","B+","AB-","AB+"], receive: ["O-","B-"] },
    "B+":  { give: ["B+","AB+"], receive: ["O-","O+","B-","B+"] },
    "AB-": { give: ["AB-","AB+"], receive: ["O-","A-","B-","AB-"] },
    "AB+": { give: ["AB+"], receive: ["O-","O+","A-","A+","B-","B+","AB-","AB+"] }
  };
  // Normalize display: buttons use "A−" (minus sign) but data uses "A-"
  function normType(t) { return t.replace("−", "-"); }
  function displayType(t) { return t.replace("-", "−"); }

  const giveList = document.getElementById("give-list");
  const receiveList = document.getElementById("receive-list");
  const typeBtns = document.querySelectorAll(".type-btn");

  function renderType(type) {
    const key = normType(type);
    const data = compatibility[key];
    if (!data || !giveList || !receiveList) return;
    giveList.innerHTML = "";
    receiveList.innerHTML = "";
    data.give.forEach(function (t, i) {
      const li = document.createElement("li");
      li.textContent = displayType(t);
      li.style.animationDelay = (i * 0.04) + "s";
      giveList.appendChild(li);
    });
    data.receive.forEach(function (t, i) {
      const li = document.createElement("li");
      li.textContent = displayType(t);
      li.style.animationDelay = (i * 0.04) + "s";
      receiveList.appendChild(li);
    });
  }

  typeBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      typeBtns.forEach(function (b) { b.classList.remove("is-active"); b.setAttribute("aria-selected", "false"); });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");
      renderType(btn.getAttribute("data-type"));
    });
  });
  renderType("A+"); // initial

  /* ---------- Eligibility self-check ---------- */
  const form = document.getElementById("check-form");
  const result = document.getElementById("check-result");
  const emoji = document.getElementById("check-emoji");
  const title = document.getElementById("check-title");
  const desc = document.getElementById("check-desc");
  const retry = document.getElementById("check-retry");

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const fd = new FormData(form);
      const answers = {
        age: fd.get("age"),
        weight: fd.get("weight"),
        interval: fd.get("interval"),
        health: fd.get("health"),
        meds: fd.get("meds")
      };
      const allYes = Object.keys(answers).every(function (k) { return answers[k] === "yes"; });
      const hardFail = answers.age === "no" || answers.weight === "no";

      if (allYes) {
        emoji.textContent = "🎉";
        title.textContent = "지금 헌혈이 가능해요!";
        desc.textContent = "기본 조건을 모두 충족하셨습니다. 가까운 헌혈의 집에서 생명을 나눠주세요. 신분증을 꼭 챙기시고, 물을 충분히 드시고 방문하세요!";
      } else if (hardFail) {
        emoji.textContent = "🙏";
        title.textContent = "이번에는 어려울 수 있어요";
        desc.textContent = "나이 또는 체중 기준으로 헌혈이 제한될 수 있습니다. 하지만 헌혈 홍보와 캠페인 참여로도 큰 힘이 됩니다. 함께 알려주세요!";
      } else {
        emoji.textContent = "🩺";
        title.textContent = "조금 더 확인이 필요해요";
        desc.textContent = "최근 복용한 약, 시술, 헌혈 간격 등에 따라 헌혈이 일시적으로 제한될 수 있습니다. 현장 문진에서 정확한 상담을 받아보세요. 컨디션을 회복한 뒤 언제든 환영합니다!";
      }
      result.hidden = false;
      result.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    if (retry) {
      retry.addEventListener("click", function () {
        form.reset();
        result.hidden = true;
        form.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  }

  /* ---------- Blood center locator ---------- */
  const centers = window.RC_CENTERS || [];
  const regionSelect = document.getElementById("region-select");
  const searchInput = document.getElementById("center-search");
  const listEl = document.getElementById("locate-list");
  const countEl = document.getElementById("locate-count");
  const emptyEl = document.getElementById("locate-empty");

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function telHref(tel) { return "tel:" + tel.replace(/[^0-9+]/g, ""); }

  if (regionSelect && listEl && centers.length) {
    // Populate region options in first-seen order
    const regionOrder = [];
    centers.forEach(function (c) {
      if (regionOrder.indexOf(c.region) === -1) regionOrder.push(c.region);
    });
    let opts = '<option value="">전체 혈액원 (' + centers.length + "곳)</option>";
    regionOrder.forEach(function (r) {
      const n = centers.filter(function (c) { return c.region === r; }).length;
      opts += '<option value="' + escapeHtml(r) + '">' + escapeHtml(r) + " (" + n + "곳)</option>";
    });
    regionSelect.innerHTML = opts;

    function render() {
      const region = regionSelect.value;
      const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
      const filtered = centers.filter(function (c) {
        if (region && c.region !== region) return false;
        if (q) {
          const hay = (c.name + " " + c.region + " " + c.addr + " " + c.type).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      countEl.textContent = "총 " + filtered.length + "곳의 헌혈의 집";
      emptyEl.hidden = filtered.length !== 0;

      listEl.innerHTML = filtered.map(function (c) {
        return (
          '<article class="center-card" role="listitem">' +
            '<div class="center-top">' +
              "<h4>" + escapeHtml(c.name) + "</h4>" +
              '<span class="center-type">' + escapeHtml(c.type) + "</span>" +
            "</div>" +
            '<p class="center-region">🩸 ' + escapeHtml(c.region) + "혈액원</p>" +
            '<p class="center-addr">📍 ' + escapeHtml(c.addr.trim()) + "</p>" +
            '<a class="center-tel" href="' + telHref(c.tel) + '">📞 ' + escapeHtml(c.tel.trim()) + "</a>" +
          "</article>"
        );
      }).join("");
    }

    regionSelect.addEventListener("change", render);
    if (searchInput) searchInput.addEventListener("input", render);
    render();
  }

  /* ---------- Footer year (static-safe) ---------- */
  // Year is fixed in markup; no dynamic date needed.
})();
