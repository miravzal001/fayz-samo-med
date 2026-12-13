import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { Bot, LoaderCircle, Send, Trash2, X } from 'lucide-react'

const initialMessage = {
  role: 'assistant',
  text: 'Salom! Men AI Doctor yordamchisiman. Belgilaringiz, sog‘liq savollaringiz yoki qaysi mutaxassisga murojaat qilishni ayting. Men tashxis qo‘ymayman, faqat umumiy tibbiy ma’lumot beraman.',
}

export default function AIDoctor({ open, onClose, doctors }) {
  const [messages, setMessages] = useState([initialMessage])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const scrollRef = useRef(null)
  const panelRef = useRef(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, loading])

  useEffect(() => {
    if (!open) return
    const context = gsap.context(() => {
      gsap.fromTo('[data-ai-panel]',
        { y: 28, opacity: 0, scale: 0.985 },
        { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: 'power3.out' },
      )
    }, panelRef)

    const handleKey = (event) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', handleKey)
    return () => {
      window.removeEventListener('keydown', handleKey)
      context.revert()
    }
  }, [open, onClose])

  const sendMessage = async (event) => {
    event?.preventDefault()
    const text = input.trim()
    if (!text || loading) return

    setError('')
    setInput('')
    setMessages((current) => [...current, { role: 'user', text }])
    setLoading(true)

    try {
      const response = await fetch('/api/ai-doctor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messages.slice(-8),
          availableDoctors: doctors.map(({ name, specialty, image }) => ({ name, specialty, image })),
        }),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'AI Doctor javob bera olmadi.')

      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          text: data.reply,
          specialist: data.recommendedSpecialist || null,
          matchedDoctor: data.matchedDoctor || null,
        },
      ])
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  const clearChat = () => {
    setMessages([initialMessage])
    setError('')
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-sm md:items-center md:p-5" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div ref={panelRef} data-ai-panel className="flex h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[24px] bg-white shadow-2xl md:h-[680px] md:rounded-[24px]" role="dialog" aria-modal="true" aria-label="AI Doctor chat">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#2D68C4] text-white shadow-lg shadow-blue-500/20">
              <Bot size={22} />
            </div>
            <div>
              <p className="font-black text-slate-900">AI Doctor</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Online
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button type="button" onClick={clearChat} className="flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900" title="Yangi suhbat">
              <Trash2 size={18} />
            </button>
            <button type="button" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900" title="Yopish">
              <X size={20} />
            </button>
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto bg-[#F3F7FC] px-4 py-5 md:px-6">
          <div className="space-y-4">
            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm ${message.role === 'user' ? 'rounded-br-md bg-[#2D68C4] text-white' : 'rounded-bl-md border border-slate-200 bg-white text-slate-700'}`}>
                  <p className="whitespace-pre-wrap">{message.text}</p>

                  {message.specialist && (
                    <p className="mt-3 border-t border-slate-100 pt-3 text-xs font-bold uppercase tracking-wide text-[#2D68C4]">
                      Tavsiya: {message.specialist}
                    </p>
                  )}

                  {message.matchedDoctor && (
                    <div className="mt-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                      {message.matchedDoctor.image && (
                        <img src={message.matchedDoctor.image} alt={message.matchedDoctor.name} className="h-14 w-14 rounded-xl object-cover" />
                      )}
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900">{message.matchedDoctor.name}</p>
                        <p className="text-xs text-slate-500">{message.matchedDoctor.specialty}</p>
                        <a href="#doctors" onClick={onClose} className="mt-2 inline-block text-xs font-bold text-[#2D68C4]">Doktor kartasiga o‘tish</a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">
                  <LoaderCircle size={16} className="animate-spin text-[#2D68C4]" /> AI Doctor yozmoqda...
                </div>
              </div>
            )}

            {error && <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-800">{error}</p>}
          </div>
        </div>

        <form onSubmit={sendMessage} className="border-t border-slate-200 bg-white p-3 md:p-4">
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-1.5 focus-within:border-[#2D68C4] focus-within:bg-white">
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Savolingizni yozing..."
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none"
              disabled={loading}
            />
            <button type="submit" disabled={!input.trim() || loading} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2D68C4] text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40" title="Yuborish">
              <Send size={18} />
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
