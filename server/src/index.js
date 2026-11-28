import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import pg from 'pg'

const SERVICES = ['Класична стрижка', 'Стрижка + борода', 'Догляд за бородою', 'Королівське гоління']
const SLOTS = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00']

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
})

const app = express()
app.use(helmet())
app.use(cors({ origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : true }))
app.use(express.json({ limit: '10kb' }))

const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))
const todayStr = () => new Date().toISOString().slice(0, 10)

app.get('/api/health', (_req, res) => res.json({ ok: true }))

// Зайняті години на обрану дату
app.get('/api/slots', async (req, res) => {
  const { date } = req.query
  if (!isDate(date)) return res.status(400).json({ error: 'Невірна дата' })
  try {
    const { rows } = await pool.query(
      "SELECT to_char(booking_time, 'HH24:MI') AS t FROM bookings WHERE booking_date = $1",
      [date]
    )
    res.json({ taken: rows.map((r) => r.t) })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Помилка сервера' })
  }
})

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false })

app.post('/api/bookings', limiter, async (req, res) => {
  const { name, phone, service, date, time } = req.body ?? {}
  const clean = typeof name === 'string' ? name.trim() : ''
  if (clean.length < 2 || clean.length > 60) return res.status(400).json({ error: 'Вкажіть імʼя (2-60 символів)' })
  if (typeof phone !== 'string' || !/^\+?[0-9\s()-]{7,20}$/.test(phone)) return res.status(400).json({ error: 'Невірний номер телефону' })
  if (!SERVICES.includes(service)) return res.status(400).json({ error: 'Оберіть послугу зі списку' })
  if (!isDate(date) || date < todayStr()) return res.status(400).json({ error: 'Оберіть дату не раніше сьогодні' })
  if (!SLOTS.includes(time)) return res.status(400).json({ error: 'Оберіть час зі списку' })

  try {
    await pool.query(
      'INSERT INTO bookings (name, phone, service, booking_date, booking_time) VALUES ($1,$2,$3,$4,$5)',
      [clean, phone.trim(), service, date, time]
    )
    res.status(201).json({ ok: true })
  } catch (e) {
    if (e.code === '23505') return res.status(409).json({ error: 'Цей час уже зайнятий, оберіть інший' })
    console.error(e)
    res.status(500).json({ error: 'Помилка сервера, спробуйте пізніше' })
  }
})

const port = process.env.PORT || 4000
app.listen(port, () => console.log(`API: http://localhost:${port}`))
