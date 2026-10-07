# meshkor.io — тимчасова сторінка MESHKOR

Статичний сайт для GitHub Pages: без збірки, без серверної частини.

| Файл | Що це |
|---|---|
| `index.html`, `assets/style.css`, `assets/app.js` | сторінка, стилі, анімації й форма |
| `privacy.html`, `terms.html`, `404.html` | політика, умови, сторінка помилки |
| `assets/logo.svg`, `logo-dark.png`, `avatar-512.png`, `favicon.svg`, `og.png` | логотип, аватар для Telegram/Meta/Google, прев’ю для соцмереж |
| `CNAME` | домен `meshkor.io` для GitHub Pages |
| `telegram-form/` | скрипт і інструкція: заявки з форми → ваш Telegram |

## Публікація на GitHub Pages
1. GitHub → **New repository** → назва, наприклад, `meshkor-site` → Public → Create.
2. **Add file → Upload files** → перетягніть увесь вміст цієї папки (не саму папку) → Commit.
3. **Settings → Pages** → Source: *Deploy from a branch* → Branch: `main` / `(root)` → Save.
4. Там же **Custom domain**: `meshkor.io` → Save (файл `CNAME` уже є).

## DNS у Spaceship (Domain Manager → meshkor.io → Advanced DNS)
Видаліть стандартні записи парковки, якщо є, і додайте:

| Тип | Host | Значення |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | `<ваш-логін>.github.io` |

Через 10–60 хв у **Settings → Pages** з’явиться зелена перевірка → увімкніть **Enforce HTTPS** (сертифікат безкоштовний, від GitHub).

Рекомендовано: **GitHub → Settings (профіль) → Pages → Add a domain** — підтвердити `meshkor.io` TXT-записом, щоб ніхто інший не міг підключити ваш домен.

## Після публікації
- Підключіть форму до Telegram: `telegram-form/ІНСТРУКЦІЯ.md`.
- Створіть пошту `hello@meshkor.io` (вона вказана в політиці конфіденційності) — наприклад, через Spaceship Spacemail або Zoho Mail.
- Оновлення сайту: змінили файл → Commit → через 1–2 хв зміни на meshkor.io. Після змін у `style.css` / `app.js` збільште `?v=1` в `index.html`, щоб браузери не тримали старий кеш.
