// ============================================================
//  הגדרת השדות — מקור אמת יחיד לטופס, לשרת ולמסד הנתונים.
//  Single source of truth for the fields — used by BOTH the
//  browser (window.FIELDS) and the Node backend (require).
//  לשנות שדות? רק כאן. (וגם עמודה תואמת ב-server/schema.sql)
// ============================================================
(function (root, factory) {
  var FIELDS = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = FIELDS; // Node backend
  } else {
    root.FIELDS = FIELDS; // browser
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  return [
    {
      key: "sample_date",
      label: "תאריך הדגימה",
      type: "date",
      required: true,
      defaultToday: true,
    },
    {
      key: "plot_id",
      label: "מזהה / שם החלקה",
      type: "text",
      placeholder: "לדוגמה: חלקה 12",
    },
    {
      key: "region",
      label: "אזור בישראל",
      type: "select",
      required: true,
      options: [
        "ערבה דרומית",
        "ערבה תיכונה",
        "ערבה צפונית",
        "בקעת הירדן",
        "עמק הירדן",
      ],
    },
    {
      key: "tree_age",
      label: "גיל העץ (שנים)",
      type: "integer",
      min: 0,
      placeholder: "מספר שלם",
    },
    {
      key: "water_use_m3",
      label: 'שימוש במים (קוב / מ"ק)',
      type: "number",
      required: true,
      min: 0,
      step: "0.01",
    },
    {
      key: "water_evaporated",
      label: 'כמות מים שהתאדו (מ"מ)',
      type: "number",
      min: 0,
      step: "0.01",
    },
    {
      key: "lulav_length_cm",
      label: 'אורך הלולב (ס"מ)',
      type: "number",
      min: 0,
      step: "0.1",
    },
    {
      key: "irrigation_method",
      label: "שיטת השקיה",
      type: "select",
      options: ["טפטוף", "המטרה", "שילוב", "אחר"],
    },
    {
      key: "pest_observed",
      label: "נצפו מזיקים / מחלות",
      type: "boolean",
    },
    {
      key: "notes",
      label: "הערות",
      type: "textarea",
      placeholder: "כל מידע נוסף...",
    },
  ];
});
