import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Bot, MessageCircle } from 'lucide-react'
import AIDoctor from './components/AIDoctor'
import AdminPanel from './components/AdminPanel'
import logo from './assets/logo.png'
import ins from './assets/instagram.png'
import clinicPhoto from './assets/fayz-samo-med-clinic.jpg'
import heroVideo from './assets/SaveVid_Net_AQPGb9ybUaD9Kf1Hlm9pTBfycYaDrg_OSrIYlMRpuyLhu7WDZUS.mp4'
import jasur from './assets/jasur.png'
import abror from './assets/abror.png'
import sidiq from './assets/sidiq.png'
const services = [
  {
    icon: '🩺',
    title: 'Umumiy tekshiruv',
    text: 'Klinikamizda zamonaviy diagnostika, ko‘rish va tekshirish usullari bilan yuqori sifatli maslahat beriladi.',
  },
  {
    icon: '👨‍⚕️',
    title: 'LOR ko‘rigi',
    text: 'Burun, quloq va tomoq kasalliklarini aniqlash va davolash bo‘yicha professional xizmatlar.',
  },
  {
    icon: '👶',
    title: 'Pediatriya',
    text: 'Kichkintoylarning rivojlanishi, immuniteti va salomatligi uchun individual yondashuv.',
  },
  {
    icon: '💉',
    title: 'Laboratoriya',
    text: 'Zudlik bilan natijalar beruvchi laboratoriya xizmatlari va tekshiruvlar mavjud.',
  },
]

const defaultDoctors = [
  {
    name: 'Abdujabborov Jasurbek Abdujalilovich',
    specialty: 'LOR shifokori',
    experience: '6 yil tajriba',
    image: jasur,
  },
  {
    name: 'Raimov Abrorbek Avazbekovich',
    specialty: 'LOR shifokori',
    experience: '4 yil tajriba',
    image:
     abror,
  },
  {
    name: 'Xusanov Siddiq Alisherovich',
    specialty: 'Pediatr shifokori',
    experience: '4,5 yil tajriba',
    image:
      sidiq,
  },
]

const defaultPrices = [
  { name: 'Umumiy konsultatsiya', price: '200 000 so‘m' },
  { name: 'LOR ko‘rigi', price: '80 000 so‘m' },
  { name: 'Pediatr ko‘rigi', price: '150 000 so‘m' },
  { name: 'Laboratoriya tekshiruvi', price: '60 000 so‘mdan 400 000 so‘mgacha' },
]

const starLine = '★'.repeat(5)

function App() {
  const [comments, setComments] = useState([])
  const [form, setForm] = useState({ name: '', text: '', rating: 5 })
  const [reviewStatus, setReviewStatus] = useState('')
  const [showAllComments, setShowAllComments] = useState(false)
  const [visitor, setVisitor] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('fayz-samo-visitor') || 'null')
    } catch {
      return null
    }
  })
  const [visitorForm, setVisitorForm] = useState({ name: '', phone: '' })
  const [visitorStatus, setVisitorStatus] = useState('')
  const [visitors, setVisitors] = useState([])
  const [isVideoMuted, setIsVideoMuted] = useState(true)
  const [isAIDoctorOpen, setIsAIDoctorOpen] = useState(false)
  const [isAdminOpen, setIsAdminOpen] = useState(false)
  const pageRef = useRef(null)
  const visitorPanelRef = useRef(null)
  const defaultAdminData = {
    doctors: defaultDoctors,
    prices: defaultPrices,
    clinic: {
      name: 'FAYZ SAMO MED',
      address: 'Toshkent shahri, Sergeli 2-bekat oldida',
      workTime: '24/7 — har kuni ochiq',
      telegram: 'https://t.me/fayzsamomed',
      patientCount: '800+',
    },
  }
  const [adminData, setAdminData] = useState(defaultAdminData)

  useEffect(() => {
    let active = true
    fetch('/api/settings', { cache: 'no-store' })
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Klinika sozlamalarini yuklab bo‘lmadi.')
        if (active && data.settings) setAdminData(data.settings)
      })
      .catch((error) => {
        if (active) console.error('Klinika sozlamalari yuklanmadi:', error.message)
      })
    return () => { active = false }
  }, [])

  const doctors = adminData.doctors
  const priceList = adminData.prices
  const clinic = adminData.clinic
  const visibleComments = showAllComments ? comments : comments.slice(0, 3)
  const visitorInitial = visitor?.name?.trim()?.charAt(0)?.toLocaleUpperCase('uz-UZ') || ''

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)

    const context = gsap.context(() => {
      gsap.from('[data-hero-entrance]', {
        y: 34,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
      })

      gsap.utils.toArray('[data-reveal]').forEach((element) => {
        gsap.from(element, {
          y: 42,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 88%',
            once: true,
          },
        })
      })

      gsap.utils.toArray('[data-stagger]').forEach((group) => {
        gsap.from(group.children, {
          y: 28,
          opacity: 0,
          duration: 0.65,
          stagger: 0.09,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: group,
            start: 'top 86%',
            once: true,
          },
        })
      })
    }, pageRef)

    return () => context.revert()
  }, [])

  useEffect(() => {
    if (visitor) return
    const context = gsap.context(() => {
      gsap.fromTo('[data-visitor-modal]',
        { y: 30, opacity: 0, scale: 0.975 },
        { y: 0, opacity: 1, scale: 1, duration: 0.55, ease: 'power3.out' },
      )
    }, visitorPanelRef)
    return () => context.revert()
  }, [visitor])

  useEffect(() => {
    let active = true
    fetch('/api/comments')
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Sharhlarni yuklab bo‘lmadi.')
        if (active && Array.isArray(data.comments)) setComments(data.comments)
      })
      .catch(() => {
        if (active) setReviewStatus('Sharhlarni hammaga ko‘rsatish uchun serverdagi baza sozlanishi kerak.')
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!visitor || localStorage.getItem('fayz-samo-visitor-synced') === 'true') return

    fetch('/api/visitors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: visitor.name, phone: visitor.phone || '' }),
    }).then((response) => {
      if (response.ok) localStorage.setItem('fayz-samo-visitor-synced', 'true')
    }).catch(() => {})
  }, [visitor])

  const saveAdminData = async (data, pin) => {
    const response = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-pin': pin },
      body: JSON.stringify({ settings: data }),
    })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || 'Klinika sozlamalarini saqlab bo‘lmadi.')
    setAdminData(result.settings || data)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!form.name.trim() || !form.text.trim()) {
      setReviewStatus('Ism va izoh maydonlarini to‘ldiring.')
      return
    }

    setReviewStatus('Izoh yuborilmoqda...')
    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          rating: form.rating,
          text: form.text.trim(),
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Izohni yuborib bo‘lmadi.')
      setComments((previous) => [data.comment, ...previous])
      setForm({ name: '', text: '', rating: 5 })
      setReviewStatus('Rahmat! Izohingiz saytga qo‘shildi.')
    } catch (error) {
      setReviewStatus(error.message || 'Izoh yuborilmadi. Keyinroq qayta urinib ko‘ring.')
    }
  }

  const submitVisitor = async (event) => {
    event.preventDefault()
    const name = visitorForm.name.trim()
    const phone = visitorForm.phone.trim()
    if (name.length < 2) {
      setVisitorStatus('Iltimos, ismingizni to‘liq kiriting.')
      return
    }
    if (phone && phone.replace(/\D/g, '').length < 9) {
      setVisitorStatus('Iltimos, to‘g‘ri telefon raqam kiriting yoki maydonni bo‘sh qoldiring.')
      return
    }

    setVisitorStatus('Ma’lumot saqlanmoqda...')
    try {
      const response = await fetch('/api/visitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Ma’lumotni saqlab bo‘lmadi.')
      const savedVisitor = data.visitor || { name, phone }
      localStorage.setItem('fayz-samo-visitor', JSON.stringify(savedVisitor))
      localStorage.setItem('fayz-samo-visitor-synced', 'true')
      setVisitor(savedVisitor)
      setVisitorStatus('')
      setVisitorForm({ name: '', phone: '' })
    } catch (error) {
      setVisitorStatus(error.message || 'Ma’lumot yuborilmadi. Qayta urinib ko‘ring.')
    }
  }

  const loadVisitors = async (pin) => {
    const response = await fetch('/api/visitors', { headers: { 'x-admin-pin': pin } })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Mehmonlar ro‘yxatini yuklab bo‘lmadi.')
    setVisitors(Array.isArray(data.visitors) ? data.visitors : [])
  }

  const deleteComment = async (commentId, pin) => {
    const response = await fetch(`/api/comments/${encodeURIComponent(commentId)}`, {
      method: 'DELETE',
      headers: { 'x-admin-pin': pin },
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Izohni o‘chirib bo‘lmadi.')
    setComments((previous) => previous.filter((comment) => comment.id !== commentId))
  }

  return (
    <div ref={pageRef} className="min-h-screen bg-slate-50 text-slate-800">
      {!visitor && (
        <div ref={visitorPanelRef} className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/70 p-5 backdrop-blur-md">
          <form data-visitor-modal onSubmit={submitVisitor} className="w-full max-w-md rounded-[24px] bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-2xl font-black text-brand-700">F</div>
            <h2 className="mt-5 text-2xl font-black text-slate-900">Xush kelibsiz!</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Saytimizdan foydalanish uchun ismingizni kiriting. Telefon raqami ixtiyoriy.</p>
            <label className="mt-5 block text-sm font-bold text-slate-700">Ismingiz
              <input
                value={visitorForm.name}
                onChange={(event) => setVisitorForm((current) => ({ ...current, name: event.target.value }))}
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-brand-500"
                placeholder="Masalan, Aziz"
                autoComplete="name"
                maxLength={60}
              />
            </label>
            <label className="mt-4 block text-sm font-bold text-slate-700">Telefon raqamingiz <span className="font-normal text-slate-400">(ixtiyoriy)</span>
              <input
                type="tel"
                value={visitorForm.phone}
                onChange={(event) => setVisitorForm((current) => ({ ...current, phone: event.target.value }))}
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-brand-500"
                placeholder="+998 90 123 45 67"
                autoComplete="tel"
                maxLength={30}
              />
            </label>
            {visitorStatus && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{visitorStatus}</p>}
            <button type="submit" className="mt-5 w-full rounded-xl bg-brand-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-brand-700">Saytga kirish</button>
          </form>
        </div>
      )}

      {visitorInitial && (
        <div className="fixed right-4 top-4 z-[70] flex items-center gap-2 rounded-full border border-slate-200 bg-white/95 py-1 pl-1 pr-3 shadow-lg backdrop-blur-md" title={visitor.name}>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-base font-black text-white">{visitorInitial}</div>
          <span className="hidden max-w-28 truncate text-sm font-bold text-slate-800 sm:block">{visitor.name}</span>
        </div>
      )}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 overflow-hidden rounded-[12px] bg-white shadow-sm">
              <img src={logo} alt="FAYZ SAMO MED" className="h-full w-full object-cover" />
            </div>
            <div>
              <p className="text-lg font-extrabold tracking-tight text-slate-900">{clinic.name}</p>
              <p className="text-xs text-slate-500">Klinikasi</p>
            </div>
          </div>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#home" className="transition hover:text-brand-700">Bosh sahifa</a>
            <a href="#services" className="transition hover:text-brand-700">Xizmatlar</a>
            <a href="#doctors" className="transition hover:text-brand-700">Doktorlar</a>
            <a href="#process" className="transition hover:text-brand-700">Qabul jarayoni</a>
            <a href="#prices" className="transition hover:text-brand-700">Narxlar</a>
            <a href="#ai-doctor" className="transition hover:text-brand-700">AI Doctor</a>
            <a href="#location" className="transition hover:text-brand-700">Manzil</a>
            <a href="#reviews" className="transition hover:text-brand-700">Sharhlar</a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsAdminOpen(true)}
              className="hidden rounded-full border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-brand-600 hover:text-brand-700 sm:block"
            >
              Admin panel
            </button>
            <a
              href={clinic.telegram}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700"
            >
              Bog‘lanish
            </a>
          </div>
        </div>
      </header>

      <main>
        <section id="home" className="relative overflow-hidden bg-slate-200">
          <video
            autoPlay
            muted={isVideoMuted}
            loop
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
          >
            <source src={heroVideo} type="video/mp4" />
          </video>
          <button
            type="button"
            onClick={() => setIsVideoMuted((prev) => !prev)}
            className="absolute right-5 top-5 z-20 rounded-full border border-white/40 bg-slate-950/40 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-slate-900/60"
          >
            {isVideoMuted ? 'Ovoz yoqish' : 'Ovoz o‘chirish'}
          </button>
          <div className="absolute inset-0 bg-slate-900/35 backdrop-blur-[1px]" />
          <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[1.2fr_0.8fr] lg:px-8 lg:py-24">
            <div className="flex flex-col justify-center">
              <span data-hero-entrance className="mb-5 inline-flex w-fit items-center rounded-full border border-white/50 bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-700 shadow-sm backdrop-blur-sm">
                Salomatlik – eng muhim
              </span>
              <h1 data-hero-entrance className="max-w-xl text-4xl font-black tracking-tight text-white md:text-5xl lg:text-6xl">
                Siz uchun qulay va ishonchli tibbiy xizmat.
              </h1>
              <p data-hero-entrance className="mt-6 max-w-lg text-lg leading-8 text-slate-100/90">
                {clinic.name} klinikasi tajribali shifokorlar, zamonaviy diagnostika va individual yondashuv orqali har bir bemorga sifatli tibbiy xizmat ko‘rsatadi.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#prices"
                  className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
                >
                  Narxlarni ko‘rish
                </a>
                <a
                  href="#doctors"
                  className="rounded-full border border-white/60 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  Doktorlar bilan tanishish
                </a>
                <a
                  href="https://www.instagram.com/fayzsamo.medical?igsh=MWhhbXNwMWNzMHFjYQ=="
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full bg-gradient-to-r from-pink-500 to-orange-400 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-pink-500/30 transition hover:brightness-110"
                >
                  Instagram
                </a>
              </div>

              <div className="mt-10 grid max-w-lg grid-cols-3 gap-4">
                <div className="rounded-2xl border border-white/30 bg-white/15 p-4 shadow-sm backdrop-blur-sm">
                  <p className="text-2xl font-black text-white">YANGI </p>
                  <p className="mt-1 text-sm text-slate-100">FILYAL </p>
                </div>
                <div className="rounded-2xl border border-white/30 bg-white/15 p-4 shadow-sm backdrop-blur-sm">
                  <p className="text-2xl font-black text-white">{clinic.patientCount || '800+'}</p>
                  <p className="mt-1 text-sm text-slate-100">Bemorlar</p>
                </div>
                <div className="rounded-2xl border border-white/30 bg-white/15 p-4 shadow-sm backdrop-blur-sm">
                  <p className="text-2xl font-black text-white">4.8</p>
                  <p className="mt-1 text-sm text-slate-100">Baholash</p>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -left-6 top-6 h-40 w-40 rounded-full bg-brand-100 blur-3xl" />
              <div className="absolute -right-5 bottom-8 h-40 w-40 rounded-full bg-cyan-100 blur-3xl" />

              <div className="relative overflow-hidden rounded-[32px] border border-white/30 bg-white/10 p-4 shadow-soft backdrop-blur-sm">
                <div className="absolute bottom-10 left-6 right-6 z-10 rounded-2xl border border-white/60 bg-white/75 p-4 shadow-lg backdrop-blur-md">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Bugun</p>
                      <p className="mt-1 text-lg font-bold text-slate-900">Konsultatsiya</p>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                      Mavjud
                    </span>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
                    <span>Ish vaqti {clinic.workTime}</span>
                    <a
                      href="https://t.me/fayzsamomed"
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-brand-700 hover:text-brand-900"
                    >
                      Telegram orqali
                    </a>
                  </div>
                </div>

                <img
                  src={clinicPhoto}
                  alt="FAYZ SAMO MED klinikasining tashqi ko‘rinishi"
                  className="h-[520px] w-full rounded-[24px] object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <section id="services" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <div data-reveal className="mb-10 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-700">Xizmatlar</p>
            <h2 className="mt-3 text-3xl font-black text-slate-900 md:text-4xl">Bemorlarimiz uchun to‘liq xizmat ko‘rsatamiz</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
            {services.map((service) => (
              <div key={service.title} className="min-h-[220px] rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-soft sm:p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-2xl shadow-sm sm:h-14 sm:w-14 sm:rounded-2xl">
                  {service.icon}
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 sm:mt-5 sm:text-xl">{service.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 sm:mt-3 sm:leading-7">{service.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="doctors" className="bg-slate-900 py-20 text-white">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="mb-10 text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-300">Doktorlar</p>
              <h2 className="mt-3 text-3xl font-black md:text-4xl">Yuqori malakali mutaxassislar</h2>
            </div>

            <div data-stagger className="grid gap-8 md:grid-cols-3">
              {doctors.map((doctor, index) => (
                <div key={doctor.name} className="relative h-[420px] overflow-hidden rounded-[28px] border border-slate-700 bg-slate-800 shadow-soft">
                  <img
                    src={doctor.image}
                    alt={doctor.name}
                    className={`absolute inset-0 h-full w-full ${index === 0 ? 'object-contain object-center bg-slate-100' : 'object-cover'}`}
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent px-6 pb-6 pt-20">
                    <p className="text-xl font-bold text-white">{doctor.name}</p>
                    <p className="mt-2 text-sm text-teal-300">{doctor.specialty}</p>
                    <p className="mt-3 text-sm text-slate-300">{doctor.experience}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="process" className="overflow-hidden bg-white py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="grid items-end gap-8 lg:grid-cols-[0.75fr_1.25fr]">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-700">Qabul jarayoni</p>
                <h2 className="mt-3 max-w-md text-3xl font-black text-slate-900 md:text-4xl">
                  Bemor uchun oddiy va ravshan yo‘l
                </h2>
                <p className="mt-5 max-w-lg leading-7 text-slate-600">
                  Birinchi aloqadan tashxis va davolash rejasigacha har bir bosqichda sizga aniq ma’lumot beriladi.
                </p>
              </div>

              <div data-stagger className="grid grid-cols-3 border-y border-slate-200">
                {[
                  { number: '01', title: 'Bog‘laning', text: 'Telegram yoki telefon orqali qulay vaqtni tanlang.' },
                  { number: '02', title: 'Tekshiruv', text: 'Mutaxassis bemorning holatini batafsil ko‘rib chiqadi.' },
                  { number: '03', title: 'Reja', text: 'Natijalar asosida individual davolash yo‘nalishi belgilanadi.' },
                ].map((step, index) => (
                  <div
                    key={step.number}
                    className={`min-h-48 px-5 py-7 ${index > 0 ? 'border-l border-slate-200' : ''}`}
                  >
                    <p className="text-5xl font-black text-brand-100">{step.number}</p>
                    <p className="mt-5 text-lg font-bold text-slate-900">{step.title}</p>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{step.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-5 border-l-4 border-brand-600 bg-brand-50 px-6 py-5">
              <p className="text-sm font-semibold text-slate-700">
                Tibbiy yordam 24/7 — sizga qulay va ishonchli klinikaga murojaat qiling.
              </p>
              <a
                href="https://t.me/fayzsamomed"
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                Bog‘lanish
              </a>
            </div>
          </div>
        </section>

        <section id="prices" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <div data-reveal className="mb-10 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-700">Narxlar</p>
            <h2 className="mt-3 text-3xl font-black text-slate-900 md:text-4xl">Shaffof narxlar va qulay xizmat</h2>
          </div>

          <div data-stagger className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {priceList.map((item) => (
              <div key={item.name} className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-xl text-brand-700">
                  ✓
                </div>
                <p className="text-lg font-bold text-slate-900">{item.name}</p>
                <p className="mt-4 text-2xl font-black text-brand-700">{item.price}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="reviews" className="bg-gradient-to-br from-brand-50 to-white py-20">
          <div data-reveal className="mx-auto grid max-w-7xl gap-8 px-5 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-700">Bemorlar fikri</p>
              <h2 className="mt-3 text-3xl font-black text-slate-900 md:text-4xl">Bemorlarimizning fikrlari</h2>

              <div className="mt-8 space-y-5">
                {!visibleComments.length && (
                  <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
                    Hozircha izohlar yo‘q. Birinchi bo‘lib fikringizni qoldiring.
                  </p>
                )}
                {visibleComments.map((comment, index) => (
                  <div key={comment.id || `${comment.name}-${index}`} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-lg font-bold text-slate-900">{comment.name}</p>
                      <span className="text-sm font-semibold text-amber-500">{comment.rating}{' '}{starLine.slice(0, comment.rating)}</span>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-slate-600">{comment.text}</p>
                  </div>
                ))}

                {comments.length > 3 && (
                  <button
                    type="button"
                    onClick={() => setShowAllComments((prev) => !prev)}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-300 hover:text-brand-700"
                  >
                    <span>{showAllComments ? 'Yashirish' : 'Yana ko‘rish'}</span>
                    <span className={`text-base transition-transform ${showAllComments ? 'rotate-180' : ''}`}>
                      ↓
                    </span>
                  </button>
                )}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
              <p className="text-2xl font-black text-slate-900">Fikr qoldiring</p>
              <div className="mt-5 space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Ism</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-500 focus:bg-white"
                    placeholder="Ismingiz"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Baholash</label>
                  <select
                    value={form.rating}
                    onChange={(event) => setForm({ ...form, rating: Number(event.target.value) })}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-500 focus:bg-white"
                  >
                    <option value={5}>5 yulduz</option>
                    <option value={4}>4 yulduz</option>
                    <option value={3}>3 yulduz</option>
                    <option value={2}>2 yulduz</option>
                    <option value={1}>1 yulduz</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Izoh</label>
                  <textarea
                    rows="5"
                    value={form.text}
                    onChange={(event) => setForm({ ...form, text: event.target.value })}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-500 focus:bg-white"
                    placeholder="Xizmatimiz haqida fikringizni yozing..."
                  />
                </div>
              </div>

              {reviewStatus && <p role="status" className="mt-4 text-sm leading-6 text-slate-600">{reviewStatus}</p>}

              <button
                type="submit"
                className="mt-6 w-full rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                Izohni yuborish
              </button>
            </form>
          </div>
        </section>

        <section id="ai-doctor" className="overflow-hidden bg-[#EAF2FC] py-20">
          <div data-reveal className="mx-auto grid max-w-7xl items-center gap-10 px-5 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
            <div>
              <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-[#2D68C4]">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> AI Doctor online
              </p>
              <h2 className="mt-4 max-w-xl text-4xl font-black leading-tight text-slate-900 md:text-5xl">
                Belgilaringizni yozing, AI Doctor yo‘l ko‘rsatsin
              </h2>
              <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
                O‘zbek yoki rus tilida sog‘liq bo‘yicha savol bering. AI umumiy ma’lumot beradi, mos mutaxassisni tavsiya qiladi va shoshilinch belgilarni tanishga yordam beradi.
              </p>

              <button
                type="button"
                onClick={() => setIsAIDoctorOpen(true)}
                className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#2D68C4] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
              >
                <MessageCircle size={20} /> AI Doctor bilan suhbatlashish
              </button>
            </div>

            <div className="relative mx-auto w-full max-w-lg rounded-[28px] border border-white/80 bg-white p-5 shadow-soft">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#2D68C4] text-white">
                  <Bot size={23} />
                </div>
                <div>
                  <p className="font-black text-slate-900">AI Doctor</p>
                  <p className="text-xs font-semibold text-emerald-600">Online yordamchi</p>
                </div>
              </div>

              <div className="space-y-3 py-5">
                <div className="max-w-[82%] rounded-2xl rounded-bl-md bg-slate-100 px-4 py-3 text-sm leading-6 text-slate-700">
                  Salomatlik holatingiz haqida nimalarni bilishni xohlaysiz?
                </div>
                <div className="ml-auto max-w-[72%] rounded-2xl rounded-br-md bg-[#2D68C4] px-4 py-3 text-sm leading-6 text-white">
                  Tez-tez bosh og‘rig‘i kuzatilmoqda.
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsAIDoctorOpen(true)}
                className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-sm text-slate-400 transition hover:border-[#2D68C4]"
              >
                Xabar yozing...
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2D68C4] text-white"><MessageCircle size={16} /></span>
              </button>
            </div>
          </div>
        </section>

        <section id="location" className="border-y border-slate-200 bg-slate-50 py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div data-reveal className="grid overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-soft lg:grid-cols-[0.85fr_1.15fr]">
              <div className="flex flex-col justify-center p-8 md:p-10">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-700">Bizning manzil</p>
                <h2 className="mt-3 text-3xl font-black text-slate-900 md:text-4xl">Klinikamizga osongina yetib oling</h2>

                <div className="mt-7 space-y-5">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xl text-brand-700">
                      📍
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Manzil</p>
                      <p className="mt-1 font-bold text-slate-900">{clinic.address}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xl text-brand-700">
                      🕐
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Ish vaqti</p>
                      <p className="mt-1 font-bold text-slate-900">{clinic.workTime}</p>
                    </div>
                  </div>
                </div>

                <a
                  href="https://www.google.com/maps/search/?api=1&query=Sergeli+2-bekat+Toshkent"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700"
                >
                  Yo‘nalish olish
                  <span aria-hidden="true">→</span>
                </a>
              </div>

              <div className="min-h-[420px] bg-slate-200 lg:min-h-[520px]">
                <iframe
                  title="FAYZ SAMO MED location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d223.0345304066998!2d69.20498144779008!3d41.226499291883606!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x38ae6190173d3525%3A0x4783c4188ce28474!2zNjZHNCtIM1YsINGD0LvQuNGG0LAg0KHQtdGA0LPQtdC70LggNSAzMiwgMTAwMDg1LCDQotC-c2hrZW50LCBUb3Noa2VudCwg0KPQt9Cx0LXQutC40YHRgtCw0L0!5e0!3m2!1sru!2s!4v1795891754062!5m2!1sru!2s"
                  className="h-full min-h-[420px] w-full border-0 lg:min-h-[520px]"
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer id="contact" className="bg-slate-950 text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 lg:grid-cols-3 lg:px-8">
          <div>
            <p className="text-2xl font-black text-white">{clinic.name}</p>
            <p className="mt-3 max-w-md text-sm leading-7 text-slate-400">
              O‘zingizga yaqin va ishonchli klinikaga murojaat qiling. Biz har bir bemorga ehtiyotkorlik va g’amxo‘rlik bilan yondashamiz.
            </p>
          </div>

          <div>
            <p className="text-lg font-bold text-white">Kontaktlar</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              <li>📍 {clinic.address}</li>
              <li>
                <a href="https://t.me/fayzsamomed" target="_blank" rel="noreferrer" className="text-slate-300 hover:text-white">
                  Telegram: @fayzsamomed
                </a>
              </li>
              <li className="flex items-center gap-2">
                <img className="h-4 w-4" src={ins} alt="Instagram" />
                <a href="https://www.instagram.com/fayzsamo.medical?igsh=MWhhbXNwMWNzMHFjYQ==" target="_blank" rel="noreferrer" className="text-slate-300 hover:text-white">
                  https://www.instagram.com/fayzsamo.medical
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-lg font-bold text-white">Ish vaqti</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              <li>{clinic.workTime}</li>
            </ul>
          </div>
        </div>
      </footer>

      <button
        type="button"
        onClick={() => setIsAIDoctorOpen(true)}
        className="fixed bottom-5 right-5 z-40 flex h-14 items-center gap-2 rounded-full bg-[#2D68C4] px-4 text-sm font-bold text-white shadow-2xl shadow-blue-900/25 transition hover:-translate-y-1 hover:bg-blue-700"
        aria-label="AI Doctor bilan suhbatlashish"
      >
        <Bot size={21} />
        <span className="hidden sm:inline">AI Doctor</span>
      </button>

      <AIDoctor open={isAIDoctorOpen} onClose={() => setIsAIDoctorOpen(false)} doctors={doctors} />
      {isAdminOpen && (
        <AdminPanel
          open={isAdminOpen}
          onClose={() => setIsAdminOpen(false)}
          doctors={doctors}
          prices={priceList}
          clinic={clinic}
          onSave={saveAdminData}
          comments={comments}
          onDeleteComment={deleteComment}
          visitors={visitors}
          onLoadVisitors={loadVisitors}
        />
      )}
    </div>
  )
}

export default App
