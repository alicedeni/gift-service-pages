/** Визуализация usm.yaml: колонки сценариев, stories, объём задач. */
(function () {
  var root = document.getElementById("usm-board");
  if (!root) return;

  var src = root.getAttribute("data-src") || "raw/usm.yaml";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function moscowClass(m) {
    if (m === "must") return "usm-m-must";
    if (m === "should") return "usm-m-should";
    if (m === "could") return "usm-m-could";
    return "usm-m-soft";
  }

  function statusPill(works, mvp) {
    if (works) return '<span class="pill pill-ok">works</span>';
    if (mvp) return '<span class="pill pill-soft">MVP → ' + esc(mvp) + "</span>";
    return '<span class="pill pill-soft">не в прототипе</span>';
  }

  function storyById(stories, id) {
    for (var i = 0; i < stories.length; i++) {
      if (stories[i].id === id) return stories[i];
    }
    return null;
  }

  function render(data) {
    var stories = data.stories || [];
    var scenarios = data.scenarios || [];
    var volume = data.volume || [];
    var mvp = data.mvp_cp1 || {};

    var html = "";

    html +=
      '<div class="usm-meta">' +
      '<span class="pill pill-soft">milestone · ' +
      esc(data.milestone) +
      "</span>" +
      '<span class="pill pill-soft">map · ' +
      esc(data.map) +
      "</span>" +
      '<span class="muted">легенда:</span>' +
      '<span class="usm-leg usm-m-must">must</span>' +
      '<span class="usm-leg usm-m-should">should</span>' +
      '<span class="usm-leg usm-m-could">could</span>' +
      '<span class="pill pill-ok">works</span>' +
      "</div>";

    if (mvp.date || mvp.check) {
      html +=
        '<div class="usm-mvp card">' +
        "<h2>MVP-CP1 · " +
        esc(mvp.date || "—") +
        "</h2>" +
        "<p>Зависит от " +
        esc((mvp.depends_on || []).join(", ")) +
        "</p>" +
        "<ul>" +
        (mvp.architecture || [])
          .map(function (line) {
            return "<li>" + esc(line) + "</li>";
          })
          .join("") +
        "</ul>" +
        (mvp.check
          ? '<p class="note">' + esc(mvp.check) + "</p>"
          : "") +
        "</div>";
    }

    html += '<div class="usm-cols">';
    scenarios.forEach(function (sc) {
      html += '<article class="usm-col">';
      html +=
        '<header class="usm-col-head">' +
        "<h2>" +
        esc(sc.id) +
        "</h2>" +
        '<p class="usm-title">' +
        esc(sc.title) +
        "</p>" +
        '<p class="muted"><b>' +
        esc(sc.actor) +
        "</b> · " +
        esc(sc.goal) +
        "</p>" +
        '<p class="usm-done">Done: ' +
        esc(sc.done_when) +
        "</p>" +
        "</header>";

      html += '<div class="usm-stories">';
      (sc.stories || []).forEach(function (sid) {
        var st = storyById(stories, sid);
        if (st) {
          html +=
            '<div class="usm-story ' +
            moscowClass(st.moscow) +
            '">' +
            '<div class="usm-story-top">' +
            "<code>" +
            esc(st.id) +
            "</code>" +
            statusPill(st.works, st.mvp) +
            "</div>" +
            '<p class="usm-goal">' +
            esc(st.goal) +
            "</p>" +
            '<div class="usm-tags">' +
            '<span class="usm-leg ' +
            moscowClass(st.moscow) +
            '">' +
            esc(st.moscow) +
            "</span>" +
            '<span class="pill pill-soft">' +
            esc(st.stage) +
            "</span>" +
            "</div>" +
            (st.note
              ? '<p class="usm-note">' + esc(st.note) + "</p>"
              : "") +
            "</div>";
        } else {
          html +=
            '<div class="usm-story usm-story-ghost">' +
            "<code>" +
            esc(sid) +
            "</code>" +
            '<p class="muted">в сценарии, без детальной карточки в yaml</p>' +
            "</div>";
        }
      });
      html += "</div>";

      html +=
        '<footer class="usm-col-foot">' +
        '<span class="muted">задачи:</span> ' +
        (sc.tasks || [])
          .map(function (t) {
            return "<code>" + esc(t) + "</code>";
          })
          .join(" ") +
        "<br/><span class=\"muted\">кейсы:</span> " +
        ((sc.verification && sc.verification.cases) || [])
          .map(function (c) {
            return "<code>" + esc(c) + "</code>";
          })
          .join(" ") +
        "</footer>";
      html += "</article>";
    });
    html += "</div>";

    var byStage = {};
    volume.forEach(function (v) {
      var st = v.stage || "—";
      if (!byStage[st]) byStage[st] = [];
      byStage[st].push(v);
    });
    var stages = Object.keys(byStage);

    html += '<div class="card usm-volume"><h2>Объём задач</h2>';
    html += '<div class="usm-vol-grid">';
    stages.forEach(function (stage) {
      html +=
        '<div class="usm-vol-col"><h3>' +
        esc(stage) +
        "</h3><div class="usm-chips">";
      byStage[stage].forEach(function (v) {
        var cls =
          "usm-chip " +
          moscowClass(v.moscow) +
          (v.works ? " is-on" : " is-off");
        var tip = [v.moscow, v.works ? "works" : "pending"]
          .concat(v.mvp ? ["mvp:" + v.mvp] : [])
          .concat(v.note ? [v.note] : [])
          .concat(v.issue ? ["#" + v.issue] : [])
          .join(" · ");
        html +=
          '<span class="' +
          cls +
          '" title="' +
          esc(tip) +
          '">' +
          esc(v.id) +
          "</span>";
      });
      html += "</div></div>";
    });
    html += "</div></div>";

    root.innerHTML = html;
  }

  root.innerHTML = '<p class="muted">Собираю карту из ' + esc(src) + "…</p>";

  function fail(msg) {
    root.innerHTML =
      '<p class="note">' +
      esc(msg) +
      "</p>";
  }

  fetch(src)
    .then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.text();
    })
    .then(function (text) {
      if (typeof jsyaml === "undefined") {
        fail("Не загрузился парсер YAML (js-yaml). Нужен интернет.");
        return;
      }
      var data = jsyaml.load(text);
      render(data);
    })
    .catch(function () {
      fail(
        "Не удалось загрузить карту. Откройте через GitHub Pages или: npx --yes serve ."
      );
    });
})();
