// ===== THE EVARA Google Sheets Settings =====
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwiCb8XM8nyhT7EGm3yHaRh_v4k6z0dGQXrblGv2e0TMrCZGmjuVaM8VjvytqZ0SHhCSw/exec";

// Mobile navigation
const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");

menuToggle.addEventListener("click", () => {
  navigation.classList.toggle("open");
  menuToggle.textContent = navigation.classList.contains("open") ? "✕" : "☰";
});

document.querySelectorAll(".navigation a").forEach(link => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
    menuToggle.textContent = "☰";
  });
});

// Hero slideshow
const heroSlides = document.querySelectorAll(".hero-slide");
let currentSlide = 0;

if (heroSlides.length > 1) {
  setInterval(() => {
    heroSlides[currentSlide].classList.remove("active");
    currentSlide = (currentSlide + 1) % heroSlides.length;
    heroSlides[currentSlide].classList.add("active");
  }, 4500);
}

// Floor plan tabs
const planTabs = document.querySelectorAll(".plan-tab");
const planPanels = document.querySelectorAll(".plan-panel");

planTabs.forEach(tab => {
  tab.addEventListener("click", () => {
    const targetId = tab.dataset.plan;

    planTabs.forEach(button => {
      button.classList.remove("active");
      button.setAttribute("aria-selected", "false");
    });

    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");

    planPanels.forEach(panel => {
      const isSelected = panel.id === targetId;
      panel.classList.toggle("active", isSelected);
      panel.hidden = !isSelected;
    });
  });
});

// Current year in footer
document.getElementById("year").textContent = new Date().getFullYear();

// ===== Enquiry Form: Google Sheets Integration =====

const enquiryForm = document.getElementById("enquiryForm");
const formMessage = document.getElementById("formMessage");
const interest = document.getElementById("interest");
const dateRow = document.getElementById("dateRow");

const syncDateRow = () => {
  dateRow.hidden = interest.value !== "Site visit";
};

interest.addEventListener("change", syncDateRow);
syncDateRow();

// Buttons marked data-interest pre-select the option in the form
document.querySelectorAll("[data-interest]").forEach(btn => {
  btn.addEventListener("click", () => {
    interest.value = btn.dataset.interest;
    syncDateRow();

    setTimeout(() => {
      document.getElementById("name").focus({
        preventScroll: true
      });
    }, 700);
  });
});

// Submit enquiry to Google Sheets
enquiryForm.addEventListener("submit", async event => {
  event.preventDefault();

  const submitButton = event.submitter;

  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const message = document.getElementById("message").value.trim();
  const date = document.getElementById("visitDate").value;

  if (!name || !phone) {
    formMessage.textContent =
      "Please enter your name and phone number.";
    return;
  }

  if (!/^[0-9+\-\s()]{10,18}$/.test(phone)) {
    formMessage.textContent =
      "Please enter a valid phone number.";
    return;
  }

  const details = [];

  details.push("Interested in: " + interest.value);

  if (interest.value === "Site visit" && date) {
    details.push("Preferred visit date: " + date);
  }

  if (message) {
    details.push("Message: " + message);
  }

  const formData = new URLSearchParams();

  formData.append("name", name);
  formData.append("phone", phone);
  formData.append("message", details.join("\n"));

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";
  }

  formMessage.textContent = "Submitting your enquiry...";

  try {
    await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      body: formData
    });

    formMessage.textContent =
      "Thank you! Your enquiry has been submitted successfully. Our team will contact you soon.";

    enquiryForm.reset();
    syncDateRow();

  } catch (error) {
    console.error("Enquiry submission error:", error);

    formMessage.textContent =
      "Unable to submit your enquiry. Please try again later.";

  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = "Submit Enquiry";
    }
  }
});

// ===== Professional polish + motion =====
const header = document.querySelector(".header");
const bar = document.createElement("div");
bar.className = "progress";
document.body.prepend(bar);
const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  header.classList.toggle("scrolled", scrollY > 40);
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Scroll reveals (text and cards only; photos are never hidden)
[".section-heading", ".about-content", ".amenity-card", ".cta-card", ".plan-tabs", ".plan-panels", ".location-content", ".contact-details", ".enquiry-form"]
  .forEach(sel => document.querySelectorAll(sel).forEach((el, i) => {
    el.classList.add("reveal");
    el.style.setProperty("--d", (i % 4) * 0.09 + "s");
  }));
const revealer = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); revealer.unobserve(e.target); }
}), { threshold: 0, rootMargin: "0px 0px -6% 0px" });
document.querySelectorAll(".reveal").forEach(el => revealer.observe(el));
// Safety net: never leave content hidden
setTimeout(() => document.querySelectorAll(".reveal:not(.in)").forEach(el => {
  const r = el.getBoundingClientRect();
  if (r.top < innerHeight) el.classList.add("in");
}), 2500);

// Hero number counters
document.querySelectorAll(".count").forEach(el => {
  const to = +el.dataset.to, pad = +el.dataset.pad || 0;
  let t0;
  const step = t => {
    t0 = t0 ?? t;
    const p = Math.min((t - t0) / 1600, 1);
    el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3)))).padStart(pad, "0");
    if (p < 1) requestAnimationFrame(step);
  };
  el.textContent = "0".repeat(pad);
  setTimeout(() => requestAnimationFrame(step), 1300);
});

// Highlight current section in the menu
const navLinks = [...document.querySelectorAll(".navigation a")];
const spy = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
navLinks.forEach(a => { const s = document.querySelector(a.getAttribute("href")); if (s) spy.observe(s); });

// Image lightbox (gallery + floor plans)
const lb = document.createElement("div");
lb.className = "lightbox";
lb.innerHTML = '<button aria-label="Close">×</button><img alt="">';
document.body.append(lb);
const lbImg = lb.querySelector("img");
document.querySelectorAll(".gallery-item img, .plan-image img").forEach(img => {
  img.style.cursor = "zoom-in";
  img.addEventListener("click", () => { lbImg.src = img.src; lbImg.alt = img.alt; lb.classList.add("open"); });
});
lb.addEventListener("click", () => lb.classList.remove("open"));
addEventListener("keydown", e => { if (e.key === "Escape") lb.classList.remove("open"); });