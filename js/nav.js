// Progressive enhancement only. Final counter values live in the HTML.
(function () {
  const toggle = document.getElementById("nav-toggle");
  const mobile = document.getElementById("nav-mobile");
  if (toggle && mobile) {
    toggle.addEventListener("click", function () {
      const open = mobile.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      toggle.textContent = open ? "✕" : "☰";
    });
  }

  const path = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".site-header a[href]").forEach(function (link) {
    const href = link.getAttribute("href");
    if (!href || href.startsWith("http") || link.classList.contains("brand")) return;
    const file = href.replace(/^\.\//, "").replace(/^\//, "") || "index.html";
    if (file === path || (path === "index.html" && (href === "/" || href === "index.html"))) {
      link.setAttribute("aria-current", "page");
    }
  });

  document.querySelectorAll(".accordion-header").forEach(function (header) {
    header.addEventListener("click", function () {
      const content = header.nextElementSibling;
      if (!content || !content.classList.contains("accordion-content")) return;
      const isOpen = header.classList.contains("open");
      header.classList.toggle("open");
      content.classList.toggle("open");
      if (!isOpen) {
        content.style.maxHeight = content.scrollHeight + 80 + "px";
      } else {
        content.style.maxHeight = content.scrollHeight + "px";
        void content.offsetHeight;
        content.style.maxHeight = "0";
      }
    });
    const content = header.nextElementSibling;
    if (content && content.classList.contains("accordion-content")) {
      content.addEventListener("transitionend", function (e) {
        if (e.propertyName === "max-height" && header.classList.contains("open")) {
          content.style.maxHeight = "none";
        }
      });
    }
  });

  function animateCounter(el) {
    const target = parseFloat(el.getAttribute("data-target"));
    if (!isFinite(target)) return;
    const suffix = el.getAttribute("data-suffix") || "";
    const prefix = el.getAttribute("data-prefix") || "";
    const decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    const duration = 1200;
    const start = performance.now();
    function step(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const current = target * eased;
      el.textContent = prefix + current.toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = prefix + (decimals ? target.toFixed(decimals) : String(target)) + suffix;
    }
    requestAnimationFrame(step);
  }

  const counters = document.querySelectorAll("[data-counter]");
  if (counters.length && "IntersectionObserver" in window) {
    const seen = new WeakSet();
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !seen.has(entry.target)) {
          seen.add(entry.target);
          animateCounter(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { observer.observe(el); });
  }

  window.filterTimeline = function (era) {
    document.querySelectorAll(".timeline-item").forEach(function (item) {
      const yearText = (item.querySelector(".year") || {}).textContent || "";
      const year = parseInt(yearText, 10) || 0;
      let show = true;
      if (era === "prewar") show = yearText.indexOf("18") !== -1 || year < 1940;
      if (era === "coldwar") show = year >= 1945 && year < 1990;
      if (era === "post") show = year >= 1991 || /legacy|200|present/i.test(yearText);
      if (era === "1917") show = yearText.indexOf("1917") !== -1;
      if (era === "1930") show = /193|1929|1932/.test(yearText);
      item.style.display = era === "all" || show ? "" : "none";
    });
  };

  window.jumpToYear = function (year) {
    document.querySelectorAll(".timeline-item").forEach(function (item) {
      const yearText = (item.querySelector(".year") || {}).textContent || "";
      if (yearText.indexOf(year) !== -1) {
        item.scrollIntoView({ behavior: "smooth", block: "center" });
        const header = item.querySelector(".accordion-header");
        const content = item.querySelector(".accordion-content");
        if (header && content && !header.classList.contains("open")) {
          header.classList.add("open");
          content.classList.add("open");
          content.style.maxHeight = content.scrollHeight + "px";
        }
      }
    });
  };

  window.shareFact = function (text) {
    const full = text + " — " + window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(full).catch(function () {});
    }
  };

  const sourcesSearch = document.getElementById("sources-search");
  if (sourcesSearch) {
    sourcesSearch.addEventListener("input", function () {
      const term = sourcesSearch.value.toLowerCase().trim();
      document.querySelectorAll("#sources-list li, #sources-list p, #sources-list .source-item").forEach(function (item) {
        item.style.display = !term || item.textContent.toLowerCase().indexOf(term) !== -1 ? "" : "none";
      });
    });
  }
})();
