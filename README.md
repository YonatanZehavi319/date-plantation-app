# 🌴 איסוף נתונים — מטעי תמרים (Date Plantation Data Collection)

מערכת ווב תלת-שכבתית לאיסוף נתונים על מטעי תמרים בישראל.
A **3-tier web system**: mobile-friendly RTL frontend → **Node/Express backend** →
**AWS RDS (PostgreSQL)** in the cloud.

```
[ דפדפן / טופס ]  ──►  [ שרת Backend (Express) ]  ──►  [ AWS RDS · PostgreSQL ]
   frontend              validates + holds the           cloud database
   (public/)             DB password secretly            (your data)
                         (server/)
```

The browser never touches the database directly. It calls the backend API, which
holds the DB credentials, validates the input, and runs parameterized SQL.

## מבנה הפרויקט / Project structure

| נתיב | תיאור |
|------|-------|
| `public/` | הפרונט-אנד (מוגש ע"י השרת): `index.html`, `admin.html`, `css/`, `js/` |
| `public/js/fields.js` | הגדרת השדות — **מקור אמת יחיד** (משמש גם בדפדפן וגם בשרת) |
| `server/index.js` | ה-API של השרת (Express): `/api/submissions`, `/api/health` |
| `server/db.js` | חיבור ל-PostgreSQL (pg pool) |
| `server/schema.sql` | יצירת הטבלה (רץ אוטומטית באתחול) |
| `server/.env` | **הסודות שלך** (סיסמת DB, סיסמת ניהול) — לא נכנס ל-git |

---

## שלב 1 — יצירת מסד נתונים ב-AWS RDS (PostgreSQL)

1. היכנס/י ל-<https://aws.amazon.com> → צור/י חשבון (נדרש כרטיס אשראי גם ל-Free Tier).
2. בקונסולה, חפש/י **RDS** → **Create database**.
3. בחר/י:
   - **Standard create** → **PostgreSQL**
   - Templates → **Free tier**
   - **DB instance identifier**: `date-plantations`
   - **Master username**: `postgres` · **Master password**: בחר/י סיסמה (זכור/י אותה)
   - **Public access: Yes** (כדי להתחבר מהמחשב שלך לצורך ההדגמה)
4. **Create database**. ההקמה לוקחת מספר דקות.
5. כשמוכן — פתח/י את המופע והעתק/י את ה-**Endpoint** (למשל
   `date-plantations.abcdef.eu-central-1.rds.amazonaws.com`).
6. **פתיחת גישה (Security Group):** במופע → כרטיסיית **Connectivity & security** →
   **VPC security groups** → **Inbound rules** → **Edit** → **Add rule**:
   Type **PostgreSQL**, Port **5432**, Source **My IP** → Save.
   *(זה מתיר למחשב שלך להתחבר. בלי זה החיבור ייתקע.)*

> ⚠️ **חשוב לעצור אחרי ההדגמה:** ב-RDS → בחר/י את המופע → **Actions → Stop**
> (או **Delete**) כדי לא לצבור חיוב. הגדר/י גם **Billing alarm** בחשבון.

## שלב 2 — התקנת Node.js

הורד/י והתקן/י את הגרסה LTS מ-<https://nodejs.org>. לבדיקה:

```bash
node -v
npm -v
```

## שלב 3 — הגדרת השרת

```bash
cd server
npm install
```

צור/י קובץ `server/.env` (העתק/י מ-`.env.example`) ומלא/י:

```
DATABASE_URL=postgres://postgres:הסיסמה_שלך@ה-endpoint:5432/postgres
ADMIN_PASSWORD=בחר_סיסמה_לניהול
PORT=3000
PGSSL=true
```

## שלב 4 — הרצה

```bash
cd server
npm start
```

פתח/י בדפדפן:
- טופס: <http://localhost:3000>
- ניהול: <http://localhost:3000/admin.html> (הסיסמה מ-`ADMIN_PASSWORD`)

השרת יוצר את הטבלה אוטומטית בהפעלה הראשונה.

---

## ה-API / The API

| Endpoint | Method | תיאור | הרשאה |
|----------|--------|-------|-------|
| `/api/submissions` | `POST` | שמירת הגשה אחת | ציבורי |
| `/api/submissions` | `GET`  | כל ההגשות (לניהול) | דורש header `x-admin-password` |
| `/api/health` | `GET` | בדיקת חיבור ל-DB | ציבורי |

## שינוי השדות / Changing fields

עורכים **רק** את `public/js/fields.js` — הפרונט והשרת שניהם נגזרים ממנו.
אם מוסיפים/מסירים שדה, יש לעדכן גם עמודה תואמת ב-`server/schema.sql`
(ולהריץ `ALTER TABLE` על מסד הנתונים הקיים).

## אבטחה / Security notes

- סיסמת מסד הנתונים נמצאת **רק** ב-`server/.env` (בצד השרת) — לא בדפדפן ולא ב-git.
- SQL פרמטרי (`$1, $2`) מגן מפני SQL injection.
- דף הניהול נבדק **בצד השרת** (`x-admin-password`).
- לפרודקשן: אימות תעודת ה-SSL של RDS כראוי, ומעבר לאימות משתמשים אמיתי (JWT/סשן).
