// ============================================================
//  Admin dashboard: password gate, fetch rows, table, CSV export.
//  NOTE: the password check is client-side only (prototype-level).
//  For real security, use Supabase Auth + RLS (see README.md).
// ============================================================
(function () {
  "use strict";

  var cfg = window.APP_CONFIG || {};
  var FIELDS = window.FIELDS || [];
  var SESSION_KEY = "date_admin_ok";

  var configured =
    cfg.SUPABASE_URL &&
    cfg.SUPABASE_ANON_KEY &&
    cfg.SUPABASE_URL.indexOf("YOUR-PROJECT") === -1 &&
    cfg.SUPABASE_ANON_KEY.indexOf("YOUR-") === -1;

  var sb = null;
  if (configured && window.supabase) {
    sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  } else {
    document.getElementById("config-banner").style.display = "block";
  }

  var loginEl = document.getElementById("login");
  var dashEl = document.getElementById("dash");
  var pwEl = document.getElementById("pw");
  var rows = [];

  // Column definitions: form fields + timestamp
  var COLUMNS = FIELDS.map(function (f) {
    return { key: f.key, label: f.label, type: f.type };
  });

  // ---- Auth gate ----
  function showDash() {
    loginEl.style.display = "none";
    dashEl.style.display = "block";
    loadData();
  }
  function showLogin() {
    dashEl.style.display = "none";
    loginEl.style.display = "block";
    pwEl.focus();
  }

  if (sessionStorage.getItem(SESSION_KEY) === "1") {
    showDash();
  } else {
    showLogin();
  }

  document.getElementById("login-btn").addEventListener("click", tryLogin);
  pwEl.addEventListener("keydown", function (e) {
    if (e.key === "Enter") tryLogin();
  });

  function tryLogin() {
    if (pwEl.value === (cfg.ADMIN_PASSWORD || "")) {
      sessionStorage.setItem(SESSION_KEY, "1");
      pwEl.value = "";
      showDash();
    } else {
      toast("סיסמה שגויה", "err");
      pwEl.select();
    }
  }

  document.getElementById("logout-btn").addEventListener("click", function () {
    sessionStorage.removeItem(SESSION_KEY);
    showLogin();
  });
  document.getElementById("refresh-btn").addEventListener("click", loadData);
  document.getElementById("export-btn").addEventListener("click", exportCsv);

  // ---- Data load ----
  function loadData() {
    if (!sb) {
      toast("החיבור ל-Supabase לא הוגדר.", "err");
      return;
    }
    var container = document.getElementById("table-container");
    container.innerHTML = '<div class="empty">טוען...</div>';

    sb.from(cfg.TABLE_NAME || "date_samples")
      .select("*")
      .order("created_at", { ascending: false })
      .then(function (res) {
        if (res.error) {
          console.error(res.error);
          container.innerHTML =
            '<div class="empty">שגיאה בטעינה: ' + res.error.message + "</div>";
          return;
        }
        rows = res.data || [];
        document.getElementById("count").textContent = rows.length;
        renderTable(rows);
      });
  }

  function fmt(val, type) {
    if (val === null || val === undefined || val === "") return "—";
    if (type === "boolean") return val ? "כן" : "לא";
    return String(val);
  }

  function renderTable(data) {
    var container = document.getElementById("table-container");
    if (!data.length) {
      container.innerHTML = '<div class="empty">אין הגשות עדיין.</div>';
      return;
    }

    var html = "<table><thead><tr>";
    html += "<th>נשלח בתאריך</th>";
    COLUMNS.forEach(function (c) {
      html += "<th>" + esc(c.label) + "</th>";
    });
    html += "</tr></thead><tbody>";

    data.forEach(function (r) {
      html += "<tr>";
      var ts = r.created_at ? new Date(r.created_at).toLocaleString("he-IL") : "—";
      html += "<td>" + esc(ts) + "</td>";
      COLUMNS.forEach(function (c) {
        html += "<td>" + esc(fmt(r[c.key], c.type)) + "</td>";
      });
      html += "</tr>";
    });
    html += "</tbody></table>";
    container.innerHTML = html;
  }

  // ---- CSV export (Excel-friendly, UTF-8 BOM for Hebrew) ----
  function exportCsv() {
    if (!rows.length) {
      toast("אין נתונים לייצוא", "err");
      return;
    }
    var headers = ["נשלח בתאריך"].concat(
      COLUMNS.map(function (c) {
        return c.label;
      })
    );
    var lines = [headers.map(csvCell).join(",")];

    rows.forEach(function (r) {
      var ts = r.created_at ? new Date(r.created_at).toLocaleString("he-IL") : "";
      var cells = [ts].concat(
        COLUMNS.map(function (c) {
          var v = r[c.key];
          if (c.type === "boolean") return v ? "כן" : "לא";
          return v === null || v === undefined ? "" : v;
        })
      );
      lines.push(cells.map(csvCell).join(","));
    });

    var csv = "﻿" + lines.join("\r\n"); // BOM so Excel reads Hebrew
    var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download =
      "date_samples_" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function csvCell(v) {
    var s = String(v == null ? "" : v);
    if (/[",\r\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  // ---- Toast ----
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
