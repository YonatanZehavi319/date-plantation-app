// ============================================================
//  Admin dashboard: password gate, fetch rows via backend, CSV export.
//  The password is sent to the backend and verified THERE (server-side),
//  so the data is not publicly readable — a real improvement over the
//  browser-only check in the Supabase prototype.
// ============================================================
(function () {
  "use strict";

  var FIELDS = window.FIELDS || [];
  var PW_KEY = "date_admin_pw";

  var loginEl = document.getElementById("login");
  var dashEl = document.getElementById("dash");
  var pwEl = document.getElementById("pw");
  var rows = [];

  var COLUMNS = FIELDS.map(function (f) {
    return { key: f.key, label: f.label, type: f.type };
  });

  function currentPw() {
    return sessionStorage.getItem(PW_KEY) || "";
  }

  // ---- Fetch rows from backend using the stored admin password ----
  function loadData() {
    var container = document.getElementById("table-container");
    container.innerHTML = '<div class="empty">טוען...</div>';

    fetch("/api/submissions", {
      headers: { "x-admin-password": currentPw() },
    })
      .then(function (r) {
        if (r.status === 401) {
          sessionStorage.removeItem(PW_KEY);
          showLogin();
          toast("סיסמה שגויה", "err");
          throw new Error("unauthorized");
        }
        return r.json();
      })
      .then(function (data) {
        rows = (data && data.rows) || [];
        document.getElementById("count").textContent = rows.length;
        renderTable(rows);
      })
      .catch(function (e) {
        if (e.message === "unauthorized") return;
        container.innerHTML =
          '<div class="empty">שגיאה בטעינה. ודא/י שהשרת רץ.</div>';
      });
  }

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

  if (currentPw()) showDash();
  else showLogin();

  document.getElementById("login-btn").addEventListener("click", tryLogin);
  pwEl.addEventListener("keydown", function (e) {
    if (e.key === "Enter") tryLogin();
  });

  function tryLogin() {
    // Store the password, then let the backend validate it on the next request.
    sessionStorage.setItem(PW_KEY, pwEl.value);
    pwEl.value = "";
    showDash();
  }

  document.getElementById("logout-btn").addEventListener("click", function () {
    sessionStorage.removeItem(PW_KEY);
    showLogin();
  });
  document.getElementById("refresh-btn").addEventListener("click", loadData);
  document.getElementById("export-btn").addEventListener("click", exportCsv);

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

  // ---- CSV export (UTF-8 BOM so Excel reads Hebrew) ----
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

    var csv = "﻿" + lines.join("\r\n");
    var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "date_samples_" + new Date().toISOString().slice(0, 10) + ".csv";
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
