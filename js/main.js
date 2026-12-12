const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");

const themeButtons = document.querySelectorAll("[data-theme-choice]");
const themeStorageKey = "portfolio-theme";

function setTheme(theme) {
  if (theme !== "day" && theme !== "night") return;
  document.documentElement.dataset.theme = theme;
  themeButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.themeChoice === theme));
  });

  try {
    window.localStorage.setItem(themeStorageKey, theme);
  } catch (error) {
    console.warn("Theme preference could not be saved.", error);
  }
}

try {
  const savedTheme = window.localStorage.getItem(themeStorageKey);
  if (savedTheme === "day" || savedTheme === "night") {
    document.documentElement.dataset.theme = savedTheme;
    themeButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.themeChoice === savedTheme));
    });
  }
} catch (error) {
  console.warn("Saved theme preference is unavailable.", error);
}

themeButtons.forEach((button) => {
  button.addEventListener("click", () => setTheme(button.dataset.themeChoice));
});

if (menuToggle && siteNav) {
  const closeMenu = (restoreFocus = false) => {
    const wasOpen = siteNav.classList.contains("is-open");
    siteNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    if (restoreFocus && wasOpen) menuToggle.focus();
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    siteNav.classList.toggle("is-open", !isOpen);
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && siteNav.classList.contains("is-open")) closeMenu(true);
  });
}

const SCRAMBLE_CHARS = '#%&*@$01/\\<>[]';

function scrambleText(el) {
  const original = el.dataset.text || el.textContent;
  el.dataset.text = original;
  clearInterval(el._scrambleTimer);
  let frame = 0;
  el._scrambleTimer = setInterval(() => {
    el.textContent = original
      .split('')
      .map((ch, i) => (ch === ' ' ? ' ' : i < frame ? original[i] : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]))
      .join('');
    frame += 0.55;
    if (frame >= original.length) {
      clearInterval(el._scrambleTimer);
      el.textContent = original;
    }
  }, 28);
}

const scrambleElements = document.querySelectorAll(
  ".eyebrow, .mono-label, .site-nav a, .button-link, .scroll-prompt, .skip-game, .sound-toggle, .theme-switch button, .touch-button"
);

scrambleElements.forEach((el) => {
  el.classList.add("scramble");
  scrambleText(el);
  el.addEventListener("mouseenter", () => scrambleText(el));
});

if ("IntersectionObserver" in window) {
  const scrambleObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) scrambleText(entry.target);
    });
  }, { threshold: 0.15 });

  scrambleElements.forEach((el) => scrambleObserver.observe(el));
}
