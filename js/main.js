(function () {
  var KEY = "shkola-plus-edit";
  var base = window.SCHOOL;
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { saved = null; }
  var data = saved && saved.programs ? saved : base;
  var current = null;

  function programs() {
    return (data.programs || []).filter(function (p) { return p.on !== false; });
  }

  function find(id) {
    var list = programs();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }

  function money(p) {
    return p.price ? p.price : "цену уточнить";
  }

  function applyHero() {
    var title = document.getElementById("hero-title");
    title.innerHTML = "";
    title.append(document.createTextNode(data.heroTitle || base.heroTitle));
    title.append(document.createElement("br"));
    var em = document.createElement("em");
    em.id = "hero-accent";
    em.textContent = data.heroAccent || base.heroAccent;
    title.append(em);
    document.getElementById("hero-lead").textContent = data.heroLead || base.heroLead;
    if (data.phone) {
      var link = document.getElementById("phone-link");
      link.textContent = data.phone;
      link.href = "tel:" + data.phone.replace(/[^\d+]/g, "");
    }
    if (data.heroPhoto) document.getElementById("hero-photo").src = data.heroPhoto;
    var note = document.getElementById("price-note");
    if (data.priceNote) note.textContent = data.priceNote;
  }

  function fillDetail(p) {
    current = p;
    var name = document.getElementById("detail-name");
    var meta = document.getElementById("detail-meta");
    var text = document.getElementById("detail-text");
    if (name) name.textContent = p.name;
    if (meta) meta.textContent = [p.age, p.price].filter(Boolean).join(" · ");
    if (text) text.textContent = p.text;
    document.querySelectorAll("#pills button, #program-list .pick").forEach(function (b) {
      var on = b.dataset.id === p.id;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var select = document.getElementById("program-select");
    if (select) select.value = p.id;
  }

  function renderPrograms() {
    var list = document.getElementById("program-list");
    var select = document.getElementById("program-select");
    list.innerHTML = "";
    select.innerHTML = "";
    document.querySelectorAll("#pills button").forEach(function (b) {
      b.addEventListener("click", function () { fillDetail(find(b.dataset.id)); });
    });
    programs().forEach(function (p) {
      var pick = document.createElement("button");
      pick.type = "button";
      pick.dataset.id = p.id;
      pick.className = "pick";
      pick.setAttribute("aria-pressed", "false");
      var strong = document.createElement("span");
      strong.className = "pick__name";
      strong.textContent = p.name;
      var small = document.createElement("small");
      small.className = "pick__meta";
      small.textContent = [p.age, p.price].filter(Boolean).join(" · ") || "цену уточнить";
      pick.append(strong, small);
      pick.addEventListener("click", function () { fillDetail(p); });
      list.append(pick);

      var opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.name + (p.price ? " · " + p.price : "");
      select.append(opt);
    });
    var first = programs()[0];
    if (first) fillDetail(first);
  }

  function renderSoon() {
    var box = document.getElementById("soon-list");
    box.innerHTML = "";
    (data.soon || base.soon).forEach(function (item) {
      var art = document.createElement("article");
      var time = document.createElement("time");
      time.textContent = item.when;
      var h = document.createElement("h3");
      h.textContent = item.title;
      var p = document.createElement("p");
      p.textContent = item.text;
      art.append(time, h, p);
      box.append(art);
    });
  }

  function renderAdvice() {
    var box = document.getElementById("advice");
    box.innerHTML = "";
    (data.advice || base.advice).forEach(function (line) {
      var q = document.createElement("blockquote");
      q.className = "quote";
      var p = document.createElement("p");
      p.textContent = line;
      q.append(p);
      box.append(q);
    });
  }

  function renderReviews() {
    var box = document.getElementById("reviews-list");
    box.innerHTML = "";
    (data.reviews || base.reviews).forEach(function (r) {
      if (r.on === false) return;
      var art = document.createElement("blockquote");
      var p = document.createElement("p");
      p.textContent = "«" + r.text + "»";
      var foot = document.createElement("footer");
      var b = document.createElement("b");
      b.textContent = r.name;
      foot.append(b, document.createTextNode(" · " + r.when + " · " + r.source));
      art.append(p, foot);
      box.append(art);
    });
  }

  document.getElementById("program-select").addEventListener("change", function (e) {
    fillDetail(find(e.target.value));
  });

  var menu = document.querySelector(".menu");
  menu.addEventListener("click", function () {
    var open = document.body.classList.toggle("nav-open");
    menu.setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.getElementById("nav").addEventListener("click", function (e) {
    if (e.target.closest("a")) {
      document.body.classList.remove("nav-open");
      menu.setAttribute("aria-expanded", "false");
    }
  });

  document.getElementById("show-map").addEventListener("click", function () {
    var box = this.parentElement;
    box.innerHTML = '<iframe title="Школа Плюс на Авиационной, 1А" src="https://yandex.ru/map-widget/v1/?ll=34.325409%2C53.259418&amp;z=16&amp;pt=34.325409,53.259418,pm2rdm&amp;l=map"></iframe>';
  });

  function message(form) {
    var fd = new FormData(form);
    var program = find(fd.get("program"));
    var lines = [
      "Здравствуйте! Хочу записать ребёнка в «Школу Плюс».",
      "Программа: " + (program ? program.name : fd.get("program")),
      "Возраст: " + fd.get("age"),
      "Имя: " + fd.get("name"),
      "Телефон: " + fd.get("phone")
    ];
    var note = (fd.get("note") || "").trim();
    if (note) lines.push("Комментарий: " + note);
    return lines.join("\n");
  }

  document.getElementById("request").addEventListener("submit", function (e) {
    e.preventDefault();
    var text = message(e.target);
    var phone = (data.wa || base.wa);
    var status = document.getElementById("form-status");
    var url = "https://wa.me/" + phone + "?text=" + encodeURIComponent(text);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () {});
    }
    status.textContent = "Открываю WhatsApp. Текст заявки ещё и скопирован — если чат не открылся, вставьте его во ВКонтакте.";
    window.open(url, "_blank", "noopener");
  });

  document.getElementById("vk-write").addEventListener("click", function (e) {
    var form = document.getElementById("request");
    if (!form.reportValidity()) { e.preventDefault(); return; }
    var text = message(form);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () {});
    }
    document.getElementById("form-status").textContent = "Текст заявки скопирован. Вставьте его в сообщение ВКонтакте.";
  });

  applyHero();
  renderPrograms();
  renderSoon();
  renderAdvice();
  renderReviews();
})();
