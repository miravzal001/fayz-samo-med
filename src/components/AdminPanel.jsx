import { useState } from 'react'
import { Building2, Plus, Save, Settings, Trash2, UserRound, X } from 'lucide-react'

const ADMIN_PIN = '777277591201109245g'

export default function AdminPanel({ open, onClose, doctors, prices, clinic, onSave }) {
  const [pin, setPin] = useState('')
  const [authenticated, setAuthenticated] = useState(false)
  const [draftDoctors, setDraftDoctors] = useState(doctors)
  const [draftPrices, setDraftPrices] = useState(prices)
  const [draftClinic, setDraftClinic] = useState(clinic)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  if (!open) return null

  const authenticate = (event) => {
    event.preventDefault()
    if (pin === ADMIN_PIN) {
      setAuthenticated(true)
      setError('')
    } else {
      setError('PIN kod noto‘g‘ri')
    }
  }

  const updateDoctor = (index, field, value) => {
    setDraftDoctors((current) => current.map((doctor, doctorIndex) => (
      doctorIndex === index ? { ...doctor, [field]: value } : doctor
    )))
  }

  const removeDoctor = (index) => {
    setDraftDoctors((current) => current.filter((_, doctorIndex) => doctorIndex !== index))
  }

  const addDoctor = () => {
    setDraftDoctors((current) => [...current, {
      name: 'Yangi shifokor',
      specialty: 'Mutaxassislik',
      experience: 'Tajriba',
      image: '',
    }])
  }

  const updatePrice = (index, field, value) => {
    setDraftPrices((current) => current.map((price, priceIndex) => (
      priceIndex === index ? { ...price, [field]: value } : price
    )))
  }

  const saveChanges = () => {
    onSave({ doctors: draftDoctors, prices: draftPrices, clinic: draftClinic })
    setSaved(true)
    window.setTimeout(() => setSaved(false), 1800)
  }

  const closePanel = () => {
    setPin('')
    setAuthenticated(false)
    setError('')
    onClose()
  }

  if (!authenticated) {
    return (
      <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/60 p-5 backdrop-blur-sm" onMouseDown={(event) => event.target === event.currentTarget && closePanel()}>
        <form onSubmit={authenticate} className="w-full max-w-sm rounded-[24px] bg-white p-6 shadow-2xl">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white"><Settings size={21} /></div>
              <div><p className="font-black text-slate-900">Admin panel</p><p className="text-xs text-slate-500">Xavfsiz kirish</p></div>
            </div>
            <button type="button" onClick={closePanel} className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"><X size={19} /></button>
          </div>
          <label className="mb-2 block text-sm font-bold text-slate-700">PIN kod</label>
          <input
            type="password"
            value={pin}
            onChange={(event) => setPin(event.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#2D68C4]"
            placeholder="PIN kodni kiriting"
            autoFocus
          />
          {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button type="submit" className="mt-5 w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-[#2D68C4]">Kirish</button>
        </form>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[110] bg-slate-100">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6">
        <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white"><Settings size={19} /></div><p className="font-black text-slate-900">Admin panel</p></div>
        <div className="flex items-center gap-2">
          {saved && <span className="text-sm font-bold text-emerald-600">Saqlandi</span>}
          <button type="button" onClick={saveChanges} className="flex items-center gap-2 rounded-xl bg-[#2D68C4] px-4 py-2.5 text-sm font-bold text-white"><Save size={17} /> Saqlash</button>
          <button type="button" onClick={closePanel} className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500"><X size={19} /></button>
        </div>
      </div>

      <div className="mx-auto grid h-[calc(100%-64px)] max-w-7xl gap-5 overflow-y-auto p-4 md:grid-cols-[220px_1fr] md:p-6">
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-3">
          <a href="#admin-clinic" className="flex items-center gap-3 rounded-xl bg-slate-100 px-3 py-3 text-sm font-bold text-slate-900"><Building2 size={17} /> Klinik ma’lumotlar</a>
          <a href="#admin-doctors" className="mt-1 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"><UserRound size={17} /> Doktorlar</a>
          <a href="#admin-prices" className="mt-1 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"><Settings size={17} /> Narxlar</a>
        </aside>

        <main className="space-y-5 pb-10">
          <section id="admin-clinic" className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-lg font-black text-slate-900">Klinika ma’lumotlari</p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <label className="text-sm font-bold text-slate-700">Klinika nomi<input value={draftClinic.name} onChange={(event) => setDraftClinic({ ...draftClinic, name: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal outline-none focus:border-[#2D68C4]" /></label>
              <label className="text-sm font-bold text-slate-700">Ish vaqti<input value={draftClinic.workTime} onChange={(event) => setDraftClinic({ ...draftClinic, workTime: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal outline-none focus:border-[#2D68C4]" /></label>
              <label className="text-sm font-bold text-slate-700 md:col-span-2">Manzil<input value={draftClinic.address} onChange={(event) => setDraftClinic({ ...draftClinic, address: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal outline-none focus:border-[#2D68C4]" /></label>
              <label className="text-sm font-bold text-slate-700 md:col-span-2">Telegram havola<input value={draftClinic.telegram} onChange={(event) => setDraftClinic({ ...draftClinic, telegram: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal outline-none focus:border-[#2D68C4]" /></label>
            </div>
          </section>

          <section id="admin-doctors" className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between"><p className="text-lg font-black text-slate-900">Doktorlar</p><button type="button" onClick={addDoctor} className="flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-sm font-bold text-white"><Plus size={16} /> Qo‘shish</button></div>
            <div className="mt-5 space-y-4">
              {draftDoctors.map((doctor, index) => (
                <div key={index} className="grid gap-3 rounded-xl border border-slate-200 p-4 md:grid-cols-[1fr_1fr_1fr_1fr_auto]">
                  <input value={doctor.name} onChange={(event) => updateDoctor(index, 'name', event.target.value)} className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none" placeholder="Ism" />
                  <input value={doctor.specialty} onChange={(event) => updateDoctor(index, 'specialty', event.target.value)} className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none" placeholder="Mutaxassislik" />
                  <input value={doctor.experience} onChange={(event) => updateDoctor(index, 'experience', event.target.value)} className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none" placeholder="Tajriba" />
                  <input value={doctor.image || ''} onChange={(event) => updateDoctor(index, 'image', event.target.value)} className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none" placeholder="Rasm havolasi / base64" />
                  <button type="button" onClick={() => removeDoctor(index)} className="flex h-10 w-10 items-center justify-center rounded-lg text-red-500 hover:bg-red-50"><Trash2 size={17} /></button>
                </div>
              ))}
            </div>
          </section>

          <section id="admin-prices" className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-lg font-black text-slate-900">Narxlar</p>
            <div className="mt-5 space-y-3">
              {draftPrices.map((price, index) => (
                <div key={index} className="grid gap-3 md:grid-cols-[1fr_1fr]">
                  <input value={price.name} onChange={(event) => updatePrice(index, 'name', event.target.value)} className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none" />
                  <input value={price.price} onChange={(event) => updatePrice(index, 'price', event.target.value)} className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none" />
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
