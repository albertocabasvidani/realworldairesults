(() => {
  const grid = document.getElementById("cases-grid");
  const units = Array.from(document.querySelectorAll(".ad-unit"));

  function load(unit) {
    if (unit.hidden || unit.dataset.adRequested) return;
    const ins = unit.querySelector("ins.adsbygoogle");
    if (!ins || !ins.getBoundingClientRect().width) return;
    unit.dataset.adRequested = "true";
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (error) {
      // An unavailable ad blocker or network error must not affect site content.
    }
    if (observer) observer.unobserve(unit);
  }

  const observer = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) load(entry.target);
        }
      }, { rootMargin: "600px 0px", threshold: 0 })
    : null;

  function observeVisible() {
    for (const unit of units) {
      if (unit.hidden || unit.dataset.adRequested) continue;
      if (observer) observer.observe(unit);
      else load(unit);
    }
  }

  if (grid) {
    grid.addEventListener("catalogfiltered", () => {
      for (const unit of units) {
        if (unit.hidden && observer && !unit.dataset.adRequested) observer.unobserve(unit);
      }
      observeVisible();
    });
  }
  observeVisible();

  for (const button of document.querySelectorAll("[data-consent-settings]")) {
    button.addEventListener("click", () => {
      window.googlefc = window.googlefc || {};
      window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
      window.googlefc.callbackQueue.push(() => {
        if (typeof window.googlefc.showRevocationMessage === "function") {
          window.googlefc.showRevocationMessage();
        } else {
          window.location.href = button.dataset.consentSettings;
        }
      });
    });
  }
})();
