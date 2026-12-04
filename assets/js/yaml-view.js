/** Подгружает YAML в <pre data-yaml-src="…"> для показа на Pages / static server. */
(function () {
  document.querySelectorAll("pre[data-yaml-src]").forEach(function (el) {
    var src = el.getAttribute("data-yaml-src");
    if (!src) return;
    el.textContent = "Загрузка " + src + "…";
    fetch(src)
      .then(function (r) {
        if (!r.ok) throw new Error(String(r.status));
        return r.text();
      })
      .then(function (text) {
        el.textContent = text;
      })
      .catch(function () {
        el.textContent =
          "Не удалось загрузить " +
          src +
          ".\nОткройте сайт через GitHub Pages или: npx --yes serve .";
      });
  });
})();
