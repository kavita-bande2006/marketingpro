// ===== Mobile menu =====
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("open");
  menuToggle.classList.toggle("active");
});
navLinks.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.classList.remove("active");
  })
);

// ===== Navbar shadow on scroll =====
const navbar = document.getElementById("navbar");
window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY > 20);
});

// ===== Light / dark theme toggle =====
document.getElementById("themeToggle").addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try { localStorage.setItem("fs_theme", next); } catch (e) {}
});

// ===== Animated counters =====
const counterObserver = new IntersectionObserver((entries, obs) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = +el.dataset.count;
    const suffix = el.dataset.suffix || "";
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 60));
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current.toLocaleString("en-IN") + suffix;
      if (current >= target) clearInterval(timer);
    }, 25);
    obs.unobserve(el);
  });
});
document.querySelectorAll("[data-count]").forEach((c) => counterObserver.observe(c));

// ===== EMI Calculator (with donut chart) =====
const amount = document.getElementById("amount");
const rate = document.getElementById("rate");
const tenure = document.getElementById("tenure");
const donut = document.getElementById("donut");
const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

function calculateEMI() {
  const P = +amount.value;
  const r = +rate.value / 12 / 100;
  const n = +tenure.value;
  const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const total = emi * n;

  document.getElementById("amountVal").textContent = P.toLocaleString("en-IN");
  document.getElementById("rateVal").textContent = (+rate.value).toFixed(1);
  document.getElementById("tenureVal").textContent = n;
  document.getElementById("emiOut").textContent = inr(emi);
  document.getElementById("interestOut").textContent = inr(total - P);
  document.getElementById("totalOut").textContent = inr(total);
  donut.style.setProperty("--pct", ((P / total) * 100).toFixed(1) + "%");
}
[amount, rate, tenure].forEach((el) => el.addEventListener("input", calculateEMI));
calculateEMI();

// ===== FAQ accordion =====
document.querySelectorAll(".faq-item").forEach((item) => {
  item.querySelector(".faq-q").addEventListener("click", () => {
    const answer = item.querySelector(".faq-a");
    const isOpen = item.classList.contains("open");
    document.querySelectorAll(".faq-item").forEach((i) => {
      i.classList.remove("open");
      i.querySelector(".faq-a").style.maxHeight = null;
    });
    if (!isOpen) {
      item.classList.add("open");
      answer.style.maxHeight = answer.scrollHeight + "px";
    }
  });
});

// ===== Enquiry form: validation + submit to backend =====
const form = document.getElementById("enquiryForm");
const formMsg = document.getElementById("formMsg");
const submitBtn = document.getElementById("submitBtn");

const rules = {
  name: (v) => (v.trim().length >= 2 ? "" : "Please enter your full name"),
  phone: (v) => (/^[6-9]\d{9}$/.test(v.trim()) ? "" : "Enter a valid 10-digit mobile number"),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Enter a valid email address"),
  salary: (v) => (v !== "" && +v > 0 ? "" : "Enter your monthly salary"),
  company: (v) => (v.trim().length >= 2 ? "" : "Enter your company name"),
};

function validateField(input) {
  const message = rules[input.name](input.value);
  input.classList.toggle("invalid", !!message);
  input.parentElement.querySelector(".error").textContent = message;
  return !message;
}

// only allow digits in phone
document.getElementById("phone").addEventListener("input", (e) => {
  e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10);
});

Object.keys(rules).forEach((name) => {
  form.elements[name].addEventListener("blur", (e) => validateField(e.target));
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  formMsg.textContent = "";
  formMsg.className = "form-msg";

  const allValid = Object.keys(rules).map((n) => validateField(form.elements[n])).every(Boolean);
  const consent = document.getElementById("consent").checked;
  document.getElementById("consentError").textContent = consent ? "" : "Please accept to continue";
  if (!allValid || !consent) return;

  const data = {
    name: form.elements.name.value.trim(),
    phone: form.elements.phone.value.trim(),
    email: form.elements.email.value.trim(),
    salary: Number(form.elements.salary.value),
    company: form.elements.company.value.trim(),
    dob: document.getElementById("dob").value
  };

  submitBtn.disabled = true;
  submitBtn.textContent = "Submitting...";

  try {
    const res = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || "Something went wrong");

    formMsg.textContent = "✅ Thank you! Our team will contact you shortly.";
    formMsg.classList.add("success");
    form.reset();
  } catch (err) {
    formMsg.textContent = "❌ " + err.message + ". Please try again.";
    formMsg.classList.add("fail");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit Enquiry";
  }
});

// ===== Footer year =====
document.getElementById("year").textContent = new Date().getFullYear();

// ===== Fade-in on scroll =====
const revealTargets = document.querySelectorAll(
  ".section-head, .service-card, .why-item, .step, .partner, .emi-wrap > *, .enquiry-wrap > *, .faq-item, .cta-banner"
);
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("in");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
revealTargets.forEach((el, i) => {
  el.classList.add("reveal");
  el.style.transitionDelay = (i % 4) * 70 + "ms";
  revealObserver.observe(el);
});
