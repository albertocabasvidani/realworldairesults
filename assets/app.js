(() => {
  const grid = document.getElementById("cases-grid");
  if (grid) {
    const cards = Array.from(grid.querySelectorAll(".case-card"));
    const searchInput = document.getElementById("search-input");
    const sectorSelect = document.getElementById("filter-sector");
    const deptSelect = document.getElementById("filter-department");
    const impactSelect = document.getElementById("filter-impact");
    const sortSelect = document.getElementById("sort-select");
    const tagButtons = Array.from(document.querySelectorAll(".tag-chip"));
    const resultsCount = document.getElementById("results-count");
    const resetBtn = document.getElementById("reset-filters");
    const emptyResetBtn = document.getElementById("empty-reset");
    const emptyState = document.getElementById("empty-state");

    let activeTag = "";

    function readUrlParams() {
      const params = new URLSearchParams(window.location.search);
      if (params.get("q")) searchInput.value = params.get("q");
      if (params.get("sector")) sectorSelect.value = params.get("sector");
      if (params.get("department")) deptSelect.value = params.get("department");
      if (params.get("impact")) impactSelect.value = params.get("impact");
      if (params.get("sort")) sortSelect.value = params.get("sort");
      if (params.get("tag")) {
        activeTag = params.get("tag");
        tagButtons.forEach((btn) => {
          btn.setAttribute("aria-pressed", btn.dataset.tag === activeTag ? "true" : "false");
        });
      }
    }

    function syncUrlParams() {
      const params = new URLSearchParams();
      if (searchInput.value.trim()) params.set("q", searchInput.value.trim());
      if (sectorSelect.value) params.set("sector", sectorSelect.value);
      if (deptSelect.value) params.set("department", deptSelect.value);
      if (impactSelect.value) params.set("impact", impactSelect.value);
      if (activeTag) params.set("tag", activeTag);
      if (sortSelect.value !== "date-desc") params.set("sort", sortSelect.value);
      const qs = params.toString();
      const nextUrl = qs ? window.location.pathname + "?" + qs : window.location.pathname;
      window.history.replaceState(null, "", nextUrl);
    }

    function applyFilters() {
      const q = searchInput.value.trim().toLowerCase();
      const sector = sectorSelect.value;
      const dept = deptSelect.value;
      const impact = impactSelect.value;
      const sort = sortSelect.value;

      const sorted = [...cards].sort((a, b) => {
        if (sort === "company-asc") {
          return a.dataset.company.localeCompare(b.dataset.company, "en") || b.dataset.date.localeCompare(a.dataset.date);
        }
        return b.dataset.date.localeCompare(a.dataset.date);
      });

      let visible = 0;
      for (const card of sorted) {
        const matchesQ = !q || card.dataset.search.includes(q);
        const matchesSector = !sector || card.dataset.sector === sector;
        const matchesDept = !dept || card.dataset.department === dept;
        const matchesImpact = !impact || card.dataset.impact === impact;
        const cardTags = (card.dataset.tags || "").split(",");
        const matchesTag = !activeTag || cardTags.includes(activeTag);

        const show = matchesQ && matchesSector && matchesDept && matchesImpact && matchesTag;
        card.hidden = !show;
        grid.appendChild(card);
        if (show) visible += 1;
      }

      resultsCount.innerHTML = "Showing <strong>" + visible + "</strong> of " + cards.length + " case studies";
      const hasFilters = Boolean(q || sector || dept || impact || activeTag || sort !== "date-desc");
      resetBtn.hidden = !hasFilters;
      emptyState.hidden = visible > 0;
      const catalogAds = grid.querySelectorAll(":scope > [data-home-ad]");
      if (catalogAds.length) {
        const visibleCards = sorted.filter((card) => !card.hidden);
        for (const ad of catalogAds) {
          const after = Number(ad.dataset.homeAd);
          // Keep at least three case studies after the ad and never show ads on empty results.
          ad.hidden = visibleCards.length < after + 3;
          if (!ad.hidden) {
            const anchor = visibleCards[after - 1];
            if (anchor.nextElementSibling !== ad) anchor.after(ad);
          }
        }
        grid.dispatchEvent(new Event("catalogfiltered"));
      }
      syncUrlParams();
    }

    function resetAll() {
      searchInput.value = "";
      sectorSelect.value = "";
      deptSelect.value = "";
      impactSelect.value = "";
      sortSelect.value = "date-desc";
      activeTag = "";
      tagButtons.forEach((btn) => btn.setAttribute("aria-pressed", "false"));
      applyFilters();
    }

    searchInput.addEventListener("input", applyFilters);
    sectorSelect.addEventListener("change", applyFilters);
    deptSelect.addEventListener("change", applyFilters);
    impactSelect.addEventListener("change", applyFilters);
    sortSelect.addEventListener("change", applyFilters);
    resetBtn.addEventListener("click", resetAll);
    emptyResetBtn.addEventListener("click", resetAll);

    tagButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const tag = btn.dataset.tag || "";
        activeTag = activeTag === tag ? "" : tag;
        tagButtons.forEach((b) => b.setAttribute("aria-pressed", b.dataset.tag === activeTag ? "true" : "false"));
        applyFilters();
      });
    });

    readUrlParams();
    applyFilters();
  }

  const copyBtn = document.getElementById("copy-link-btn");
  if (copyBtn) {
    const feedback = document.getElementById("copy-feedback");
    copyBtn.addEventListener("click", async () => {
      const url = copyBtn.dataset.url || window.location.href;
      try {
        await navigator.clipboard.writeText(url);
        const orig = copyBtn.textContent;
        copyBtn.textContent = "Link copied!";
        if (feedback) feedback.textContent = "Case study link copied to clipboard";
        setTimeout(() => { copyBtn.textContent = orig; }, 1800);
      } catch {
        window.prompt("Copy case study link:", url);
      }
    });
  }
})();
