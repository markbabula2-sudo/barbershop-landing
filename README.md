# Кузня Barbershop: лендінг з онлайн-записом

Fullstack-проєкт для малого бізнесу: сайт з послугами та записом, де клієнт бачить **вільні години в реальному часі**, а подвійне бронювання неможливе.

**Демо:** https://barbershop-landing-silk.vercel.app/

## Що вміє
- Адаптивний сайт (React + Tailwind), доступна клавіатурна навігація
- Вибір послуги, дати й вільного часу; зайняті години вимкнені
- Валідація на сервері, захист від спаму (rate limit), безпечні заголовки (helmet)
- Подвійний запис блокується на рівні БД (UNIQUE) і повертає зрозумілу помилку

## Стек
React 18, Vite, Tailwind CSS 4, Node.js, Express, PostgreSQL

## Запуск локально
1. Створи базу й таблицю:
   ```bash
   createdb barbershop
   psql barbershop -f server/schema.sql
   ```
2. Сервер:
   ```bash
   cd server && cp .env.example .env && npm install && npm run dev
   ```
3. Клієнт (в іншому терміналі):
   ```bash
   cd client && cp .env.example .env && npm install && npm run dev
   ```
   Відкрий http://localhost:5173

## API
| Метод | Шлях | Опис |
|---|---|---|
| GET | `/api/health` | Перевірка стану |
| GET | `/api/slots?date=YYYY-MM-DD` | Зайняті години на дату |
| POST | `/api/bookings` | Створити запис (`name, phone, service, date, time`) |

## Деплой
- **База:** Render PostgreSQL (виконай `schema.sql`).
- **Сервер:** Render Web Service, root `server`, start `npm start`, змінні `DATABASE_URL`, `DATABASE_SSL=true`, `CLIENT_URL` (адреса фронта).
- **Клієнт:** Vercel, root `client`, змінна `VITE_API_URL` (адреса сервера).
