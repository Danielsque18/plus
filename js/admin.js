(function () {
  var KEY = "shkola-plus-edit";
  var base = window.SCHOOL;
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { saved = null; }
  var data = saved && saved.programs ? saved : JSON.parse(JSON.stringify(base));

  var form = document.getElementById("editor");
  form.heroTitle.value = data.heroTitle;
  form.heroAccent.value = data.heroAccent;
  form.heroLead.value = data.heroLead;
  form.phone.value = data.phone;
  form.priceNote.value = data.priceNote || "";

  var box = document.getElementById("program-fields");
  data.programs.forEach(function (p, i) {
    var det = document.createElement("details");
    det.className = "block";
    if (i === 0) det.open = true;
    var sum = document.createElement("summary");
    sum.textContent = p.name;
    var fields = document.createElement("div");
    fields.className = "fields";
    fields.innerHTML =
      '<label>Название<input data-k="name" value=""></label>' +
      '<label>Возраст<input data-k="age" value=""></label>' +
      '<label>Цена<input data-k="price" value="" placeholder="Если пусто — на сайте будет «цену уточнить»"></label>' +
      '<label>Текст<textarea data-k="text"></textarea></label>' +
      '<label class="check"><input data-k="on" type="checkbox"> Показывать на сайте</label>';
    fields.querySelector('[data-k="name"]').value = p.name;
    fields.querySelector('[data-k="age"]').value = p.age;
    fields.querySelector('[data-k="price"]').value = p.price || "";
    fields.querySelector('[data-k="text"]').value = p.text;
    fields.querySelector('[data-k="on"]').checked = p.on !== false;
    fields.dataset.id = p.id;
    det.append(sum, fields);
    box.append(det);
  });

  var soonBox = document.getElementById("soon-fields");
  (data.soon || []).forEach(function (item, i) {
    var wrap = document.createElement("div");
    wrap.className = "fields";
    wrap.innerHTML =
      '<label>Когда<input data-k="when"></label>' +
      '<label>Название<input data-k="title"></label>' +
      '<label>Текст<textarea data-k="text"></textarea></label>';
    wrap.querySelector('[data-k="when"]').value = item.when;
    wrap.querySelector('[data-k="title"]').value = item.title;
    wrap.querySelector('[data-k="text"]').value = item.text;
    wrap.dataset.i = String(i);
    soonBox.append(wrap);
  });

  function collect(photo) {
    var next = JSON.parse(JSON.stringify(base));
    next.heroTitle = form.heroTitle.value.trim();
    next.heroAccent = form.heroAccent.value.trim();
    next.heroLead = form.heroLead.value.trim();
    next.phone = form.phone.value.trim();
    next.phoneHref = "tel:" + next.phone.replace(/[^\d+]/g, "");
    next.priceNote = form.priceNote.value.trim();
    next.wa = (next.phone || "").replace(/\D/g, "");
    if (next.wa.length === 11 && next.wa.charAt(0) === "8") next.wa = "7" + next.wa.slice(1);
    next.programs = [];
    box.querySelectorAll(".fields").forEach(function (fields) {
      var prev = null;
      data.programs.forEach(function (p) { if (p.id === fields.dataset.id) prev = p; });
      next.programs.push({
        id: fields.dataset.id,
        name: fields.querySelector('[data-k="name"]').value.trim(),
        age: fields.querySelector('[data-k="age"]').value.trim(),
        price: fields.querySelector('[data-k="price"]').value.trim(),
        text: fields.querySelector('[data-k="text"]').value.trim(),
        on: fields.querySelector('[data-k="on"]').checked
      });
      if (prev && !next.programs[next.programs.length - 1].name) {
        next.programs[next.programs.length - 1].name = prev.name;
      }
    });
    next.soon = [];
    soonBox.querySelectorAll(".fields").forEach(function (fields) {
      next.soon.push({
        when: fields.querySelector('[data-k="when"]').value.trim(),
        title: fields.querySelector('[data-k="title"]').value.trim(),
        text: fields.querySelector('[data-k="text"]').value.trim()
      });
    });
    next.heroPhoto = photo || data.heroPhoto || "";
    next.reviews = base.reviews;
    next.advice = base.advice;
    return next;
  }

  function say(text) {
    document.getElementById("saved").textContent = text;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var file = form.photo.files && form.photo.files[0];
    function finish(photo) {
      try {
        localStorage.setItem(KEY, JSON.stringify(collect(photo)));
        say("Сохранено. Откройте сайт в этом же браузере — правки уже там.");
      } catch (err) {
        say("Не сохранилась обложка: файл большой. Текст можно сохранить без нового фото.");
      }
    }
    if (!file) { finish(""); return; }
    if (file.size > 1400000) {
      say("Фото больше 1,4 МБ. Возьмите снимок поменьше.");
      return;
    }
    var reader = new FileReader();
    reader.onload = function () { finish(reader.result); };
    reader.readAsDataURL(file);
  });

  document.getElementById("reset").addEventListener("click", function () {
    localStorage.removeItem(KEY);
    location.reload();
  });
})();
