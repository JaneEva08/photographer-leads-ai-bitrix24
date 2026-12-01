(() => {
  const root = document.documentElement;
  const storageKey = "studio-theme";
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  try {
    const savedTheme = localStorage.getItem(storageKey);
    if (savedTheme === "dark" || savedTheme === "light") root.dataset.theme = savedTheme;
  } catch {
    // The site stays usable when the browser blocks local storage.
  }

  document.addEventListener("DOMContentLoaded", () => {
    const button = document.getElementById("themeToggle");
    const label = document.getElementById("themeLabel");
    if (!button || !label) return;

    const syncButton = () => {
      const dark = root.dataset.theme === "dark";
      const action = dark ? "Включить светлую тему" : "Включить тёмную тему";
      button.setAttribute("aria-pressed", String(dark));
      button.setAttribute("aria-label", action);
      button.title = action;
      label.textContent = dark ? "Светлая тема" : "Тёмная тема";
    };

    syncButton();
    button.addEventListener("click", () => {
      const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
      const bounds = button.getBoundingClientRect();
      root.style.setProperty("--theme-origin-x", `${bounds.left + bounds.width / 2}px`);
      root.style.setProperty("--theme-origin-y", `${bounds.top + bounds.height / 2}px`);

      const applyTheme = () => {
        root.dataset.theme = nextTheme;
        try {
          localStorage.setItem(storageKey, nextTheme);
        } catch {
          // The current tab still changes theme if persistence is unavailable.
        }
        syncButton();
      };

      if (!motionQuery.matches) {
        root.classList.add("theme-transitioning");
        applyTheme();
        window.setTimeout(() => root.classList.remove("theme-transitioning"), 900);
      } else {
        applyTheme();
      }
    });
  });
})();
