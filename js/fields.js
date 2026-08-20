// ============================================================
//  הגדרת השדות של הטופס — מקור אמת יחיד.
//  Single source of truth for the form fields.
//  הטופס, דף הניהול וקובץ ה-SQL כולם נגזרים מהמבנה הזה.
//  Change fields here (and mirror them in supabase/schema.sql).
// ============================================================

window.FIELDS = [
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
    key: "variety",
    label: "זן התמר",
    type: "select",
    required: true,
    options: ["מג'הול", "ברהי", "דקל נור", "חיאני", "חדראווי", "אחר"],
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
    key: "bunches_per_tree",
    label: "מספר אשכולות לעץ",
    type: "integer",
    min: 0,
  },
  {
    key: "yield_kg",
    label: 'יבול לעץ (ק"ג)',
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
    key: "water_ec",
    label: "מוליכות חשמלית של המים EC (dS/m)",
    type: "number",
    min: 0,
    step: "0.01",
  },
  {
    key: "temperature_c",
    label: "טמפרטורה (°C)",
    type: "number",
    step: "0.1",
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
