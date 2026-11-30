// --- 1. Reveal on Scroll ---
const revealTargets = document.querySelectorAll(".reveal");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealTargets.forEach(target => target.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  revealTargets.forEach(target => revealObserver.observe(target));
}

// --- 2. Mobile Navigation Toggle (Defensive Guard) ---
const menuButton = document.querySelector(".nav-toggle");
const mainNav = document.getElementById("main-nav");

if (menuButton && mainNav) {
  const closeMenu = () => {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation menu");
    mainNav.classList.remove("is-open");
  };

  menuButton.addEventListener("click", () => {
    const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isExpanded));
    menuButton.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
    mainNav.classList.toggle("is-open", !isExpanded);
  });

  mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });
}

// --- 3. Inquiry Form & Toast Handling ---
const form = document.querySelector(".inquiry-form");

if (form) {
  const submitBtn = form.querySelector('button[type="submit"]');
  // Look for toast inside the form or already appended to body
  const toast = form.querySelector(".form-toast") || document.querySelector(".form-toast");
  const toastTitle = toast ? toast.querySelector(".form-toast__title") : null;
  const toastMessage = toast ? toast.querySelector(".form-toast__message") : null;
  const originalButtonHTML = submitBtn ? submitBtn.innerHTML : "Send Inquiry";
  
  let toastDismissTimer;
  let toastExitTimer;

  if (toast && toast.parentElement !== document.body) {
    document.body.append(toast);
  }

  const dismissToast = (restoreFocus = false) => {
    if (!toast) return;
    window.clearTimeout(toastDismissTimer);
    window.clearTimeout(toastExitTimer);
    toast.classList.remove("is-visible");
    toastExitTimer = window.setTimeout(() => {
      toast.classList.remove("is-success", "is-error");
    }, 400);

    if (restoreFocus && submitBtn && toast.contains(document.activeElement)) {
      submitBtn.focus();
    }
  };

  const showToast = (state) => {
    if (!toast || !toastTitle || !toastMessage) return;
    const success = state === "success";
    window.clearTimeout(toastDismissTimer);
    window.clearTimeout(toastExitTimer);
    
    toast.classList.remove("is-visible");
    toast.classList.toggle("is-success", success);
    toast.classList.toggle("is-error", !success);
    
    void toast.offsetWidth; // Force CSS repaint for animation trigger
    toast.classList.add("is-visible");
    
    toastTitle.textContent = success ? "Inquiry Dispatched" : "Dispatch Failed";
    toastMessage.textContent = success
      ? "Our fleet team will review your specs and email you shortly."
      : "Could not send inquiry. Please email bigboysrental.ph@gmail.com directly.";

    toastDismissTimer = window.setTimeout(() => dismissToast(), success ? 4000 : 6000);
  };

  const closeBtn = toast ? toast.querySelector(".form-toast__close") : null;
  if (closeBtn) {
    closeBtn.addEventListener("click", () => dismissToast(true));
  }

  form.addEventListener("submit", async (e) => {
    // 1. Instantly kill browser default navigation
    e.preventDefault();
    e.stopPropagation();

    if (!submitBtn || submitBtn.disabled) return;

    const formData = new FormData(form);
    formData.append("access_key", "424c4d0d-cd75-4892-b052-fe39545dd668");
    formData.append("subject", "New Rental Inquiry - Big Boys Rental");

    submitBtn.textContent = "Dispatching...";
    submitBtn.disabled = true;
    form.setAttribute("aria-busy", "true");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData
      });
      const data = await response.json();

      if (!response.ok || data.success !== true) {
        throw new Error("Inquiry dispatch failed");
      }

      form.reset();
      submitBtn.textContent = "Inquiry Sent ✓";
      submitBtn.classList.add("is-success");
      form.setAttribute("aria-busy", "false");
      showToast("success");

      window.setTimeout(() => {
        submitBtn.innerHTML = originalButtonHTML;
        submitBtn.classList.remove("is-success");
        submitBtn.disabled = false;
      }, 3000);
    } catch {
      submitBtn.innerHTML = originalButtonHTML;
      submitBtn.classList.remove("is-success");
      submitBtn.disabled = false;
      form.setAttribute("aria-busy", "false");
      showToast("error");
    }
  });
}