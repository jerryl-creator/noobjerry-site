// Runs before the page draws (loaded in <head>), so there's no flash of the wrong theme.
(function () {
  var root = document.documentElement;
  try {
    // A theme the visitor picked with the button wins; otherwise follow their device setting.
    var saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") root.dataset.theme = saved;
    else if (matchMedia("(prefers-color-scheme: light)").matches) root.dataset.theme = "light";
  } catch (e) {}
  if (root.dataset.theme === "light") document.querySelector('meta[name="theme-color"]').content = "#f7f7f7";
  // Play the opening animation once per visit (until the tab is closed), and never for
  // people who turned off animations.
  var seen = false;
  try {
    seen = sessionStorage.getItem("intro") === "seen";
    sessionStorage.setItem("intro", "seen");
  } catch (e) {}
  if (seen) root.classList.add("intro-seen");
  else if (!matchMedia("(prefers-reduced-motion: reduce)").matches) root.classList.add("intro");
})();
