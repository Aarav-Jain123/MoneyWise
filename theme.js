"use strict";

const themeStorageKey = "moneywise:theme";
const root = document.documentElement;
const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
const themeColor = document.querySelector('meta[name="theme-color"]');

function getSavedTheme() {
    const savedTheme = localStorage.getItem(themeStorageKey);
    return savedTheme === "light" || savedTheme === "dark"
        ? savedTheme
        : null;
}

function applyTheme(theme) {
    root.dataset.theme = theme;
    themeColor?.setAttribute(
        "content",
        theme === "dark" ? "#171523" : "#f7f5ff"
    );
}

function syncToggle(toggle) {
    const isDark = root.dataset.theme === "dark";
    toggle.textContent = isDark ? "☀️ Light mode" : "🌙 Dark mode";
    toggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
    );
    toggle.setAttribute("aria-pressed", String(isDark));
}

applyTheme(getSavedTheme() || (colorScheme.matches ? "dark" : "light"));

document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.getElementById("theme-toggle");
    if (!toggle) {
        console.error("MoneyWise theme: missing theme toggle.");
        return;
    }

    syncToggle(toggle);

    toggle.addEventListener("click", () => {
        const theme = root.dataset.theme === "dark" ? "light" : "dark";
        localStorage.setItem(themeStorageKey, theme);
        applyTheme(theme);
        syncToggle(toggle);
    });

    colorScheme.addEventListener("change", event => {
        if (getSavedTheme()) return;

        applyTheme(event.matches ? "dark" : "light");
        syncToggle(toggle);
    });

    window.addEventListener("storage", event => {
        if (event.key !== themeStorageKey) return;

        applyTheme(getSavedTheme() || (colorScheme.matches ? "dark" : "light"));
        syncToggle(toggle);
    });
});
