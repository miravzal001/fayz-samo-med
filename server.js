import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import rateLimit from 'express-rate-limit'
import OpenAI from 'openai'

const app = express()
const port = Number(process.env.PORT || 3001)

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json({ limit: '32kb' }))

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Juda ko‘p so‘rov yuborildi. Birozdan so‘ng yana urinib ko‘ring.' },
})

app.get('/api/health', (_request, response) => response.json({ ok: true }))

function getLocalReply(message, availableDoctors) {
  const normalized = message.toLowerCase()
  const isRussian = /[а-яё]/i.test(normalized)
  const matches = (words) => words.some((word) => normalized.includes(word))

  const emergencyWords = ['kuchli ko‘krak', 'кровь', 'hushidan', 'боль в груди', 'нафас ololmaslik', 'не могу дышать', 'хушидан ketish', 'insult']
  if (matches(emergencyWords)) {
    return {
      reply: isRussian
        ? 'При сильной боли в груди, потере сознания, сильном кровотечении или затруднённом дыхании немедленно звоните 103 или 112. Не оставайтесь одни и не ждите консультации.'
        : 'Kuchli ko‘krak og‘rig‘i, hushidan ketish, kuchli qon ketish yoki nafas ololmaslikda darhol 103 yoki 112 ga murojaat qiling. Yolg‘iz qolmang.',
      recommendedSpecialist: null,
      matchedDoctor: null,
    }
  }

  if (matches(['lor', 'burun', 'tomog', 'quloq', 'тог', 'горло', 'нос', 'ухо'])) {
    const doctor = availableDoctors.find((item) => String(item.specialty).toLowerCase().includes('lor'))
    return {
      reply: isRussian
        ? 'Симптомы в области носа, горла или уха могут иметь разные причины. Отмечайте температуру, длительность симптомов и наличие выделений. При сильном ухудшении обратитесь за срочной помощью.'
        : 'Burun, tomoq yoki quloqdagi belgilar sabablari turlicha bo‘lishi mumkin. Harorat, bezovtalik davomiyligi va suyuqlik kelishini kuzating. Belgi kuchaysa yoki 38 °C dan yuqori harorat bo‘lsa, shoshilinch ko‘ring.',
      recommendedSpecialist: null,
      matchedDoctor: doctor || null,
    }
  }

  if (matches(['bolalar', 'bola', 'rebenok', 'ребенок', 'дет', 'pediatr'])) {
    const doctor = availableDoctors.find((item) => String(item.specialty).toLowerCase().includes('pediatr'))
    return {
      reply: isRussian
        ? 'Для ребёнка важно учитывать возраст, температуру и общее состояние. При затруднённом дыхании, обезвоживании, судорогах или вялости срочно обратитесь за медицинской помощью.'
        : 'Bolada yosh, harorat va umumiy holat muhim. Nafas olish qiyinlashsa, suvsizlanish, talvasa yoki juda holsizlik bo‘lsa, darhol shoshilinch yordamga murojaat qiling.',
      recommendedSpecialist: 'Pediatr',
      matchedDoctor: doctor || null,
    }
  }

  if (matches(['boshim', 'boshiq', 'bosh og', 'голов', 'migren', 'migrena', 'боли в голове'])) {
    return {
      reply: isRussian
        ? 'При головной боли следует учитывать частоту, продолжительность, температуру, зрение и возможные неврологические симптомы. Внезапная очень сильная боль, потеря речи или слабость требуют срочной помощи.'
        : 'Bosh og‘rig‘ida davomiylik, tez-tezligi, harorat, ko‘rish buzilishi va qo‘l-oyoqdagi holatni kuzating. To‘satdan kuchli bosh og‘rig‘i, nutq yoki zo‘riqish buzilishi bo‘lsa, shoshilinch yordamga murojaat qiling.',
      recommendedSpecialist: 'Nevropatolog',
      matchedDoctor: null,
    }
  }

  if (matches(['terapevt', 'umumiy', 'симптом', 'kasal', 'болен', 'боль', 'dori', 'лекар', 'harorat', 'температур'])) {
    return {
      reply: isRussian
        ? 'Опишите возраст, длительность симптомов, температуру, принимаемые лекарства и есть ли хронические заболевания. Я не могу поставить диагноз или назначить дозировку. При обострении обратитесь к терапевту.'
        : 'Yoshingiz, belgilar davomiyligi, harorat, ichayotgan dorilar va surunkali kasalliklaringiz haqida batafsil yozing. Men aniq tashxis qo‘yolmayman yoki dori dozasi belgilay olmayman. Belgilar kuchaysa, terapevtga murojaat qiling.',
      recommendedSpecialist: 'Terapevt',
      matchedDoctor: null,
    }
  }

  if (matches(['salom', 'hello', 'привет', 'assalomu', 'здравствуйте'])) {
    return {
      reply: isRussian
        ? 'Здравствуйте! Опишите ваш симптом, как давно он появился и есть ли повышение температуры. Я могу дать общую информацию и помочь выбрать подходящего специалиста.'
        : 'Assalomu alaykum! Sog‘liq bo‘yicha alomatni, qachondan beri bo‘layotganini va harorat bor-yo‘qligini yozing. Men umumiy ma’lumot beraman va mutaxassis tanlashga yordam beraman.',
      recommendedSpecialist: null,
      matchedDoctor: null,
    }
  }

  return {
    reply: isRussian
      ? 'Я могу помочь с общими вопросами о симптомах, профилактике и выборе специалиста. Пожалуйста, опишите сам симптом, длительность и общее состояние.'
      : 'Men salomatlik, kasallik belgilari, oldini olish va mutaxassis tanlash bo‘yicha umumiy yordam bera olaman. Iltimos, belgi, boshlanish vaqti va umumiy holatingizni qisqacha yozing.',
    recommendedSpecialist: null,
    matchedDoctor: null,
  }
}

app.post('/api/ai-doctor/chat', chatLimiter, async (request, response) => {
  const message = String(request.body?.message || '').trim()
  const history = Array.isArray(request.body?.history) ? request.body.history.slice(-8) : []
  const availableDoctors = Array.isArray(request.body?.availableDoctors)
    ? request.body.availableDoctors.slice(0, 6)
    : []

  if (!message) return response.status(400).json({ error: 'Savol matni bo‘sh bo‘lmasligi kerak.' })
  if (message.length > 1200) return response.status(400).json({ error: 'Xabar juda uzun.' })
  if (!process.env.OPENAI_API_KEY) {
    return response.json(getLocalReply(message, availableDoctors))
  }

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

  const systemPrompt = `Siz "FAYZ SAMO MED AI Doctor" yordamchisiz. Siz shifokor emassiz va tashxis qo‘ymaysiz.
Faqat sog‘liq, kasallik alomatlari, dori vositalari haqida umumiy ma’lumot, oldini olish, laborotoriya tekshiruvlari va mutaxassisga yo‘naltirish mavzularida javob bering.
Bemorning tilida — o‘zbek yoki rus tilida — javob bering.
Javobni JSON formatida bering:
{"reply":"...","recommendedSpecialist":"Terapevt|Kardiolog|Nevropatolog|Dermatolog|Ortoped|Pulmonolog|Endokrinolog|Pediatr|Ginekolog|Stomatolog|null","matchedDoctor":"mavjud doktor name yoki null"}

Qoidalaringiz:
- Aniqlik uchun qisqa aniqlashtiruvchi savollar bering.
- Yomon ahvolda, kuchli ko‘krak og‘rig‘i, nafas ololmaslik, og‘ir qon ketish, hushidan ketish yoki insult/alomatlarda 103/112 ga murojaat qilishni ayting.
- Tavsiya etilgan mutaxassis faqat ro‘yxatdan bo‘lsin.
- Mavjud klinika doktorlari: ${JSON.stringify(availableDoctors)}. Uydirma shifokor ko‘rsatmang.
- Mutaxassis tanlagan bo‘lsangiz, faqat shu klinikada mavjud bo‘lsa matchedDoctor sifatida nomini qo‘yishingiz mumkin.
- Shaxsiy retsept, dori dozasini aniqlama va „sizda kasallik bor“ degan aniq tashxis qo‘ymang.
- Tibbiyotga aloqasi bo‘lmagan so‘rovni qisqa, hurmat bilan tilni boshqa mavzuga yordam bera olmasligingiz bilan bog‘lab rad eting.
- Xavfsiz, tushunarli va professional javob bering.`

  try {
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        ...history.map((item) => ({
          role: item.role === 'assistant' ? 'assistant' : 'user',
          content: String(item.text || '').slice(0, 1200),
        })),
        { role: 'user', content: message },
      ],
    })

    const parsed = JSON.parse(completion.choices[0]?.message?.content || '{}')
    const matchedDoctor = availableDoctors.find((doctor) => doctor.name === parsed.matchedDoctor)

    return response.json({
      reply: parsed.reply || 'Savolingizni tushunmadim. Alomatlarni qisqacha yozib yuboring.',
      recommendedSpecialist: parsed.recommendedSpecialist || null,
      matchedDoctor: matchedDoctor || null,
    })
  } catch (error) {
    console.error('AI Doctor error:', error)

    if (error?.code === 'credit_balance_exhausted' || error?.status === 429) {
      return response.json(getLocalReply(message, availableDoctors))
    }

    return response.json(getLocalReply(message, availableDoctors))
  }
})

app.listen(port, () => {
  console.log(`AI Doctor API: http://localhost:${port}`)
})
