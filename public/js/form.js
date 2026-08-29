// ============================================================
//  Public form logic: build inputs, validate, POST to the backend.
//  The browser talks ONLY to our backend (/api/...), never to the DB.
// ============================================================
(function () {
  "use strict";

  var FIELDS = window.FIELDS || [];
  var form = document.getElementById("data-form");
  var submitBtn = document.getElementById("submit-btn");

  // ---- Build the form fields from FIELDS ----
  var frag = document.createDocumentFragment();
  FIELDS.forEach(function (f) {
    frag.appendChild(buildField(f));
  });
  form.insertBefore(frag, submitBtn);

  function buildField(f) {
    var wrap = document.createElement("div");
    wrap.className = "field" + (f.type === "boolean" ? " bool" : "");

    var id = "f_" + f.key;
    var label = document.createElement("label");
    label.setAttribute("for", id);
    label.textContent = f.label;
    if (f.required) {
      var req = document.createElement("span");
      req.className = "req";
      req.textContent = "*";
      label.appendChild(req);
    }

    var input;
    if (f.type === "select") {
      input = document.createElement("select");
      var blank = document.createElement("option");
      blank.value = "";
      blank.textContent = "— בחר/י —";
      input.appendChild(blank);
      f.options.forEach(function (opt) {
        var o = document.createElement("option");
        o.value = opt;
        o.textContent = opt;
        input.appendChild(o);
      });
    } else if (f.type === "textarea") {
      input = document.createElement("textarea");
      if (f.placeholder) input.placeholder = f.placeholder;
    } else if (f.type === "boolean") {
      var sw = document.createElement("label");
      sw.className = "switch";
      input = document.createElement("input");
      input.type = "checkbox";
      var slider = document.createElement("span");
      slider.className = "slider";
      sw.appendChild(input);
      sw.appendChild(slider);
      input.id = id;
      wrap.appendChild(label);
      wrap.appendChild(sw);
      return wrap;
    } else {
      input = document.createElement("input");
      if (f.type === "date") input.type = "date";
      else if (f.type === "number" || f.type === "integer") {
        input.type = "number";
        input.inputMode = "decimal";
        if (f.step) input.step = f.step;
        if (f.type === "integer") input.step = "1";
      } else input.type = "text";
      if (f.placeholder) input.placeholder = f.placeholder;
      if (f.min !== undefined) input.min = f.min;
      if (f.defaultToday) input.value = new Date().toISOString().slice(0, 10);
    }

    input.id = id;
    input.name = f.key;
    if (f.required) input.required = true;

    wrap.appendChild(label);
    wrap.appendChild(input);
    return wrap;
  }

  // ---- Health check: warn if the backend/DB is down ----
  fetch("/api/health")
    .then(function (r) {
      if (!r.ok) throw new Error("health");
    })
    .catch(function () {
      document.getElementById("config-banner").style.display = "block";
    });

  // ---- Submit handler → POST to backend ----
  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var row = {};
    var firstInvalid = null;

    for (var i = 0; i < FIELDS.length; i++) {
      var f = FIELDS[i];
      var el = document.getElementById("f_" + f.key);
      var val;

      if (f.type === "boolean") {
        val = !!el.checked;
      } else if (f.type === "number") {
        val = el.value === "" ? null : parseFloat(el.value);
      } else if (f.type === "integer") {
        val = el.value === "" ? null : parseInt(el.value, 10);
      } else {
        val = el.value.trim() === "" ? null : el.value.trim();
      }

      if (f.required && (val === null || val === "")) {
        if (!firstInvalid) firstInvalid = el;
      }
      row[f.key] = val;
    }

    if (firstInvalid) {
      firstInvalid.focus();
      firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
      toast("יש למלא את כל שדות החובה (*)", "err");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "שולח...";

    fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(row),
    })
      .then(function (r) {
        return r.json().then(function (data) {
          return { status: r.status, data: data };
        });
      })
      .then(function (res) {
        submitBtn.disabled = false;
        submitBtn.textContent = "שליחה";
        if (res.status >= 200 && res.status < 300 && res.data.ok) {
          form.reset();
          FIELDS.forEach(function (f) {
            if (f.defaultToday) {
              document.getElementById("f_" + f.key).value = new Date()
                .toISOString()
                .slice(0, 10);
            }
          });
          toast("✅ הנתונים נשלחו בהצלחה!", "ok");
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          toast("שגיאה: " + (res.data.error || "שליחה נכשלה"), "err");
        }
      })
      .catch(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = "שליחה";
        toast("לא ניתן להתחבר לשרת. ודא/י שהשרת רץ.", "err");
      });
  });

  // ---- Toast helper ----
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function toast(msg, kind) {
    toastEl.textContent = msg;
    toastEl.className = "toast show " + (kind || "ok");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.className = "toast " + (kind || "ok");
    }, 4000);
  }
})();
