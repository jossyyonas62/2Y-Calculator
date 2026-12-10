(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const toast = message => { const node = $("toast"); node.textContent = message; node.classList.add("show"); clearTimeout(toast.timer); toast.timer = setTimeout(() => node.classList.remove("show"), 2200); };
  const closeMenu = () => { $("drawer").classList.remove("open"); $("scrim").classList.remove("open"); $("menuBtn").setAttribute("aria-expanded", "false"); $("drawer").setAttribute("aria-hidden", "true"); };
  const openMenu = () => { $("drawer").classList.add("open"); $("scrim").classList.add("open"); $("menuBtn").setAttribute("aria-expanded", "true"); $("drawer").setAttribute("aria-hidden", "false"); $("closeMenu").focus(); };
  const setTab = converter => {
    $("calculatorPanel").hidden = converter; $("converterPanel").hidden = !converter;
    $("tabCalc").setAttribute("aria-pressed", String(!converter)); $("tabConv").setAttribute("aria-pressed", String(converter));
    $("tabCalc").classList.toggle("active", !converter); $("tabConv").classList.toggle("active", converter);
    $("app").classList.toggle("converter-mode", converter);
  };
  $("tabCalc").addEventListener("click", () => setTab(false)); $("tabConv").addEventListener("click", () => setTab(true));
  $("menuBtn").addEventListener("click", openMenu); $("closeMenu").addEventListener("click", closeMenu); $("scrim").addEventListener("click", closeMenu);
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });
  const getTheme = () => document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const savedTheme = (() => { try { return localStorage.getItem("2ycalc.theme.v2"); } catch { return null; } })();
  if (savedTheme === "light" || savedTheme === "dark") document.documentElement.dataset.theme = savedTheme;
  $("toggleTheme").addEventListener("click", () => { const next = getTheme() === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = next; try { localStorage.setItem("2ycalc.theme.v2", next); } catch { /* Storage unavailable. */ } closeMenu(); });
  $("copyResult").addEventListener("click", async () => {
    const result = window.Calculator?.getCurrent() ?? "";
    try { await navigator.clipboard.writeText(result === "Error" ? "" : result); toast("Result copied"); }
    catch { toast("Copy is unavailable in this browser"); }
    closeMenu();
  });
  $("shareApp").addEventListener("click", async () => {
    const data = { title: "2Y Calculator", text: "Try 2Y Calculator, a scientific calculator with a unit converter." };
    try { if (navigator.share) await navigator.share(data); else { await navigator.clipboard.writeText(`${data.text} ${location.href}`); toast("Share text copied"); } }
    catch (error) { if (error.name !== "AbortError") toast("Sharing is unavailable"); }
    closeMenu();
  });
  $("aboutButton").addEventListener("click", () => {
    const panel = $("aboutPanel");
    panel.hidden = !panel.hidden;
    $("aboutButton").setAttribute("aria-expanded", String(!panel.hidden));
  });
  window.AppUI = { toast, closeMenu };
})();
