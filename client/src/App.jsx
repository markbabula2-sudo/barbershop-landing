import { useEffect, useState } from 'react'

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000'

const SERVICES = [
  { name: 'Класична стрижка', price: 500, time: '45 хв' },
  { name: 'Стрижка + борода', price: 800, time: '75 хв' },
  { name: 'Догляд за бородою', price: 400, time: '30 хв' },
  { name: 'Королівське гоління', price: 600, time: '40 хв' },
]
const TEAM = [
  { name: 'Андрій', role: 'Старший барбер', text: 'Класичні та фейд-стрижки, 8 років за кріслом.' },
  { name: 'Максим', role: 'Барбер', text: 'Сучасні укладки й стрижки під машинку.' },
  { name: 'Олег', role: 'Майстер бороди', text: 'Форма, догляд і гоління небезпечною бритвою.' },
]
const SLOTS = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00']
const today = () => new Date().toISOString().slice(0, 10)
const empty = { name: '', phone: '', service: SERVICES[0].name, date: '', time: '' }
const field = 'w-full rounded-md border border-bone/25 bg-deep/80 px-3 py-3 text-bone outline-none focus:border-brass focus-visible:ring-2 focus-visible:ring-brass'

export default function App() {
  const [form, setForm] = useState(empty)
  const [taken, setTaken] = useState([])
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(false)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value, ...(k === 'date' ? { time: '' } : {}) }))

  useEffect(() => {
    if (!form.date) return
    fetch(`${API}/api/slots?date=${form.date}`)
      .then((r) => r.json())
      .then((d) => setTaken(d.taken || []))
      .catch(() => setTaken([]))
  }, [form.date])

  async function submit(e) {
    e.preventDefault()
    if (!form.time) return setStatus({ ok: false, msg: 'Оберіть дату та вільний час.' })
    setLoading(true)
    setStatus(null)
    try {
      const r = await fetch(`${API}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const d = await r.json()
      if (!r.ok) throw new Error(d.error || 'Не вдалося записатися')
      setStatus({ ok: true, msg: `Записано на ${form.date}, ${form.time}. Чекаємо на вас.` })
      setForm(empty)
      setTaken([])
    } catch (err) {
      setStatus({ ok: false, msg: err.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <header className="glass fixed inset-x-0 top-0 z-20 border-b border-bone/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <a href="#top" className="font-display text-2xl">Кузня</a>
          <nav className="flex items-center gap-5 text-sm sm:gap-8">
            <a href="#services" className="hidden hover:text-brass sm:inline">Послуги</a>
            <a href="#team" className="hidden hover:text-brass sm:inline">Майстри</a>
            <a href="#booking" className="rounded-md bg-brass px-4 py-2 font-semibold text-deep hover:bg-bone focus-visible:ring-2 focus-visible:ring-bone">
              Записатися
            </a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero-bg relative flex min-h-screen items-end">
          <div className="pole absolute left-0 top-0 h-full w-3 sm:w-4" aria-hidden="true" />
          <div className="mx-auto w-full max-w-6xl px-8 pb-20 pt-40 sm:px-12">
            <h1 className="max-w-4xl font-display text-5xl leading-[1.02] sm:text-7xl lg:text-8xl">
              Стрижка без черг: обери час і приходь.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-bone/85 sm:text-xl">
              Барбершоп у центрі міста. Онлайн-запис за хвилину, зайняті години видно одразу.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a href="#booking" className="rounded-md bg-brass px-7 py-3.5 text-lg font-semibold text-deep hover:bg-bone focus-visible:ring-2 focus-visible:ring-bone">
                Записатися
              </a>
              <a href="#services" className="rounded-md border border-bone/40 px-7 py-3.5 text-lg hover:border-brass hover:text-brass focus-visible:ring-2 focus-visible:ring-brass">
                Ціни
              </a>
            </div>
            <p className="mt-10 text-sm text-bone/70">Щодня з 10:00 до 20:00. вул. Прикладна, 12.</p>
          </div>
        </section>

        <section id="services" className="mx-auto grid max-w-6xl gap-12 px-5 py-24 md:grid-cols-2 md:items-center">
          <div>
            <h2 className="font-display text-4xl sm:text-5xl">Послуги й ціни</h2>
            <ul className="mt-8">
              {SERVICES.map((s) => (
                <li key={s.name} className="flex items-baseline justify-between gap-4 border-b border-bone/20 py-5">
                  <div>
                    <p className="text-lg">{s.name}</p>
                    <p className="text-sm text-bone/60">{s.time}</p>
                  </div>
                  <p className="font-display text-2xl text-brass">{s.price} грн</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="services-bg min-h-80 rounded-2xl" role="img" aria-label="Інтерʼєр барбершопу" />
        </section>

        <section id="team" className="mx-auto max-w-6xl px-5 pb-24">
          <h2 className="font-display text-4xl sm:text-5xl">Майстри</h2>
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            {TEAM.map((m) => (
              <div key={m.name} className="flex gap-5">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-brass font-display text-2xl text-brass" aria-hidden="true">
                  {m.name[0]}
                </div>
                <div>
                  <h3 className="font-display text-2xl">{m.name}</h3>
                  <p className="text-brass">{m.role}</p>
                  <p className="mt-2 text-bone/75">{m.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="booking" className="booking-bg px-5 py-24">
          <div className="mx-auto max-w-xl">
            <h2 className="text-center font-display text-4xl sm:text-5xl">Запис онлайн</h2>
            <form onSubmit={submit} className="glass mt-10 space-y-5 rounded-2xl border border-bone/15 p-6 sm:p-8" noValidate>
              <label className="block">Імʼя
                <input className={`${field} mt-1`} value={form.name} onChange={set('name')} autoComplete="name" required />
              </label>
              <label className="block">Телефон
                <input className={`${field} mt-1`} value={form.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" placeholder="+380 50 123 45 67" required />
              </label>
              <label className="block">Послуга
                <select className={`${field} mt-1`} value={form.service} onChange={set('service')}>
                  {SERVICES.map((s) => <option key={s.name}>{s.name}</option>)}
                </select>
              </label>
              <label className="block">Дата
                <input type="date" min={today()} className={`${field} mt-1`} value={form.date} onChange={set('date')} required />
              </label>

              <fieldset>
                <legend className="mb-2">Час</legend>
                {form.date ? (
                  <div className="grid grid-cols-5 gap-2">
                    {SLOTS.map((t) => {
                      const busy = taken.includes(t)
                      const active = form.time === t
                      return (
                        <button
                          key={t}
                          type="button"
                          disabled={busy}
                          aria-pressed={active}
                          onClick={() => setForm((f) => ({ ...f, time: t }))}
                          className={`rounded-md border py-2 text-sm focus-visible:ring-2 focus-visible:ring-brass ${
                            active ? 'border-brass bg-brass text-deep' : 'border-bone/25 hover:border-brass'
                          } ${busy ? 'cursor-not-allowed text-bone/30 line-through' : ''}`}
                        >
                          {t}
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-bone/60">Спершу оберіть дату, і ми покажемо вільні години.</p>
                )}
              </fieldset>

              <button disabled={loading} className="w-full rounded-md bg-brass py-3.5 text-lg font-semibold text-deep hover:bg-bone disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-bone">
                {loading ? 'Записуємо...' : 'Записатися'}
              </button>

              {status && (
                <p role="status" className={`rounded-md border p-3 ${status.ok ? 'border-brass text-brass' : 'border-red-400 text-red-300'}`}>
                  {status.msg}
                </p>
              )}
            </form>
          </div>
        </section>
      </main>

      <footer className="border-t border-bone/20 px-5 py-12">
        <div className="mx-auto grid max-w-6xl gap-8 text-sm sm:grid-cols-3">
          <div>
            <p className="font-display text-2xl">Кузня</p>
            <p className="mt-2 text-bone/60">Барбершоп для тих, хто цінує час.</p>
          </div>
          <div>
            <p className="font-semibold">Адреса</p>
            <p className="mt-2 text-bone/70">вул. Прикладна, 12<br />Щодня з 10:00 до 20:00</p>
          </div>
          <div>
            <p className="font-semibold">Звʼязок</p>
            <p className="mt-2 text-bone/70">+380 50 000 00 00<br />Демо-проєкт, контакти вигадані</p>
          </div>
        </div>
      </footer>
    </>
  )
}
