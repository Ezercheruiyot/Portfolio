// Wait until DOM loaded
document.addEventListener("DOMContentLoaded", () => {

  /* ----------------- helpers for particles ----------------- */
  function destroyParticles() {
    const canvas = document.querySelector("#particles-js canvas");
    if (canvas) canvas.remove();
    // remove any created <div> children by particles if present
    const container = document.getElementById("particles-js");
    while (container && container.firstChild) {
      // particlesJS sometimes creates a canvas only; guard remove extra nodes that are not required
      if (container.firstChild.tagName === "CANVAS") break;
      break;
    }
  }

  function initParticles(color) {
    // Ensure previous canvas removed
    destroyParticles();

    // init
    particlesJS("particles-js", {
      particles: {
        number: { value: 80, density: { enable: true, value_area: 800 } },
        color: { value: color },
        shape: { type: "circle" },
        opacity: { value: 0.5 },
        size: { value: 3 },
        line_linked: { enable: true, distance: 150, color: color, opacity: 0.35, width: 1 },
        move: { enable: true, speed: 2.5 }
      },
      interactivity: {
        detect_on: "canvas",
        events: { onhover: { enable: true, mode: "grab" }, onclick: { enable: true, mode: "push" } },
        modes: { grab: { distance: 200, line_linked: { opacity: 0.6 } } }
      },
      retina_detect: true
    });

    // Fade in little effect
    setTimeout(() => {
      const canvas = document.querySelector("#particles-js canvas");
      if (canvas) {
        canvas.style.opacity = "0";
        canvas.style.transition = "opacity 0.6s ease";
        requestAnimationFrame(() => {
          canvas.style.opacity = "1";
        });
      }
    }, 50);
  }

  function fadeParticlesOut(cb) {
    const canvas = document.querySelector("#particles-js canvas");
    if (canvas) {
      canvas.style.transition = "opacity 0.6s ease";
      canvas.style.opacity = "0";
      setTimeout(() => {
        destroyParticles();
        cb && cb();
      }, 650);
    } else {
      cb && cb();
    }
  }

  /* ----------------- theme toggle (with persistence) ----------------- */
  const body = document.body;
  const toggleBtn = document.getElementById("toggle-theme");
  const iconSpan = toggleBtn.querySelector(".icon");
  const labelSpan = toggleBtn.querySelector(".label");

  // Determine initial theme (persisted)
  const savedTheme = localStorage.getItem("theme");
  const initialDark = savedTheme === "dark" || (savedTheme === null); // default to dark if nothing saved
  if (initialDark) {
    body.classList.add("dark-mode");
    iconSpan.textContent = "☀️"; // icon shows sun meaning "switch to light"
    labelSpan.textContent = "Light Mode";
    initParticles("#38bdf8"); // cyan for dark
  } else {
    body.classList.remove("dark-mode");
    iconSpan.textContent = "🌙";
    labelSpan.textContent = "Dark Mode";
    initParticles("#475569"); // slate gray for light
  }

  // Toggle with animated icon + particles color change
  toggleBtn.addEventListener("click", () => {
    // animate icon out
    iconSpan.classList.remove("show");
    iconSpan.classList.add("hide");

    setTimeout(() => {
      // flip theme
      const nowDark = body.classList.toggle("dark-mode");
      // update localStorage
      localStorage.setItem("theme", nowDark ? "dark" : "light");

      // update label/icon and particles color with fade
      if (nowDark) {
        iconSpan.textContent = "☀️";
        labelSpan.textContent = "Light Mode";
        fadeParticlesOut(() => initParticles("#38bdf8"));
      } else {
        iconSpan.textContent = "🌙";
        labelSpan.textContent = "Dark Mode";
        fadeParticlesOut(() => initParticles("#475569"));
      }

      // animate icon back in
      iconSpan.classList.remove("hide");
      iconSpan.classList.add("show");
    }, 300); // mid-animation
  });

  /* ----------------- NAV: hamburger + close on link click ----------------- */
  const navToggle = document.getElementById("nav-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (navToggle) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // close mobile menu when a nav link is clicked
  document.querySelectorAll(".nav-links .nav-link").forEach(link => {
    link.addEventListener("click", () => {
      if (navLinks.classList.contains("open")) {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  });

  /* ----------------- active link highlight on scroll ----------------- */
  const sections = document.querySelectorAll("section[id]");
  const navItems = document.querySelectorAll(".nav-links .nav-link");

  function highlightOnScroll() {
    const offset = document.querySelector("header").offsetHeight + 12;
    let currentId = "";
    sections.forEach(sec => {
      const top = sec.offsetTop - offset;
      const height = sec.offsetHeight;
      if (window.pageYOffset >= top && window.pageYOffset < top + height) {
        currentId = sec.getAttribute("id");
      }
    });

    navItems.forEach(a => {
      a.classList.remove("active");
      if (a.getAttribute("href") === `#${currentId}`) a.classList.add("active");
    });
  }
  window.addEventListener("scroll", highlightOnScroll, { passive: true });
  // run once on load
  highlightOnScroll();

  /* ----------------- Read More toggles for labs ----------------- */
  window.toggleDetails = function (id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.display = (el.style.display === "block") ? "none" : "block";
  };

});
// ===== FORM SUBMISSION HANDLING (FORMSPREE) =====
const form = document.getElementById('contact-form');
const status = document.getElementById('form-status');
const submitBtn = document.getElementById('submit-btn');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const data = new FormData(form);
  const action = form.action;

  // Start loading state
  submitBtn.classList.add('loading');
  submitBtn.disabled = true;
  status.classList.remove('show', 'success', 'error');
  status.textContent = "Sending...";
  status.classList.add('show');

  try {
    const response = await fetch(action, {
      method: 'POST',
      body: data,
      headers: { 'Accept': 'application/json' }
    });

    if (response.ok) {
      form.reset();
      status.textContent = "✅ Message sent successfully!";
      status.classList.add('success', 'show');
    } else {
      const errorData = await response.json();
      status.textContent = errorData.error || "❌ Oops! Something went wrong.";
      status.classList.add('error', 'show');
    }
  } catch (error) {
    status.textContent = "❌ Network error. Please try again later.";
    status.classList.add('error', 'show');
  }

  // Stop loading after response
  submitBtn.classList.remove('loading');
  submitBtn.disabled = false;

  // Auto-hide message
  setTimeout(() => {
    status.classList.remove('show');
  }, 4000);
});
// ===== STRICT EMAIL LIVE VALIDATION =====
const emailInput = document.getElementById('email');
emailInput.addEventListener('input', () => {
  const pattern = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
  if (!pattern.test(emailInput.value)) {
    emailInput.setCustomValidity("Please enter a valid email address (e.g., name@example.com)");
  } else {
    emailInput.setCustomValidity("");
  }
});
// ===== TRYHACKME PROFILE TOGGLE =====
function toggleTHM() {
  const thmDiv = document.getElementById("thm-profile");
  const thmBtn = document.getElementById("thm-btn");

  // Toggle visibility class
  const isVisible = thmDiv.classList.toggle("show");

  // Change button text dynamically
  thmBtn.textContent = isVisible ? "Hide Profile" : "View Profile";
}



