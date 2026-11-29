import OpenAI from 'openai'

const requestCounts = new Map()
const specialists = ['Terapevt', 'Kardiolog', 'Nevropatolog', 'Dermatolog', 'Ortoped', 'Pulmonolog', 'Endokrinolog', 'Pediatr', 'Ginekolog', 'Stomatolog']

function isAllowedRequest(ip) {
  const now = Date.now()
  const recent = (requestCounts.get(ip) || []).filter((time) => now - time < 60_000)
  if (recent.length >= 20) return false
  recent.push(now)
  requestCounts.set(ip, recent)
  return true
}

function localReply(message, doctors) {
  const text = message.toLowerCase()
  const russian = /[а-яё]/i.test(text)
  const has = (...terms) => terms.some((term) => text.includes(term))
  const doctorFor = (term) => doctors.find((doctor) => String(doctor.specialty || '').toLowerCase().includes(term)) || null

  if (has('ko‘krak og‘rig', 'ko`krak og‘rig', 'nafas ololmay', 'hushidan ket', 'qon ketish', 'боль в груди', 'не могу дышать', 'потерял сознание', 'сильное кровотечение', 'инсульт')) {
    return {
      reply: russian
        ? 'При сильной боли в груди, затруднённом дыхании, потере сознания, сильном кровотечении или признаках инсульта немедленно звоните 103 или 112. Не ждите ответа в чате.'
        : 'Kuchli ko‘krak og‘rig‘i, nafas qisishi, hushdan ketish, kuchli qon ketishi yoki insult belgilarida darhol 103 yoki 112 ga qo‘ng‘iroq qiling. Chat javobini kutmang.',
      recommendedSpecialist: null,
      matchedDoctor: null,
    }
  }

  if (has('boshim', 'bosh og‘ri', 'bosh ogri', 'голов', 'migren', 'мигрен')) {
    return {
      reply: russian
        ? 'Головная боль может иметь разные причины. Уточните, когда она началась, насколько сильная, есть ли температура, нарушение зрения, слабость или тошнота. При внезапной сильной боли или нарушении речи/движений срочно звоните 103 или 112.'
        : 'Bosh og‘rig‘ining sabablari turlicha bo‘lishi mumkin. Qachon boshlanganini, kuchini, harorat, ko‘rish buzilishi, holsizlik yoki ko‘ngil aynishi bor-yo‘qligini yozing. To‘satdan juda kuchli og‘riq yoki nutq-harakat buzilishida 103 yoki 112 ga qo‘ng‘iroq qiling.',
      recommendedSpecialist: 'Nevropatolog',
      matchedDoctor: null,
    }
  }

  if (has('quloq', 'burun', 'tomoq', 'lor', 'ухо', 'нос', 'горло')) {
    return {
      reply: russian
        ? 'Симптомы со стороны уха, носа или горла требуют оценки специалиста. Уточните, как давно они появились, есть ли температура, боль или выделения. При резком ухудшении обратитесь за срочной помощью.'
        : 'Quloq, burun yoki tomoq alomatlarini mutaxassis baholashi kerak. Qachondan beri davom etayotgani, harorat, og‘riq yoki ajralma bor-yo‘qligini yozing. Ahvol keskin yomonlashsa, shoshilinch yordamga murojaat qiling.',
      recommendedSpecialist: null,
      matchedDoctor: doctorFor('lor'),
    }
  }

  if (has('bola', 'bolam', 'pediatr', 'ребён', 'ребен', 'дет')) {
    return {
      reply: russian
        ? 'Для ребёнка важны возраст, температура и общее состояние. Напишите возраст ребёнка, симптомы и когда они начались. При затруднённом дыхании, судорогах, выраженной сонливости или обезвоживании срочно обратитесь за медицинской помощью.'
        : 'Bola uchun yoshi, harorati va umumiy ahvoli muhim. Yoshini, alomatlarini va qachon boshlanganini yozing. Nafas olish qiyinlashsa, talvasa, kuchli uyquchanlik yoki suvsizlanish bo‘lsa, darhol tibbiy yordamga murojaat qiling.',
      recommendedSpecialist: 'Pediatr',
      matchedDoctor: doctorFor('pediatr'),
    }
  }

  if (has('yuragim', 'yurak', 'ko‘krakda siqilish', 'ko`krakda siqilish', 'yurak urishi', 'сердц', 'давление')) {
    return {
      reply: russian
        ? 'При сердцебиении или дискомфорте важно уточнить длительность, пульс и давление. Внезапная сильная боль в груди, одышка, холодный пот или слабость требуют звонка 103 или 112.'
        : 'Yurak urishi tezlashishi yoki noqulaylikda holat qancha davom etgani, puls va qon bosimini qayd eting. To‘satdan kuchli ko‘krak og‘rig‘i, nafas qisishi, sovuq ter yoki holsizlikda 103 yoki 112 ga qo‘ng‘iroq qiling.',
      recommendedSpecialist: 'Kardiolog',
      matchedDoctor: null,
    }
  }

  if (has('toshma', 'qichish', 'teri', 'сыпь', 'зуд', 'кож')) {
    return {
      reply: russian
        ? 'Высыпания и зуд могут иметь разные причины. Уточните, когда они появились, где расположены и менялись ли недавно лекарства или средства ухода. При отёке лица или затруднении дыхания срочно звоните 103 или 112.'
        : 'Toshma va qichishish turli sabablarga bog‘liq bo‘lishi mumkin. Qachon boshlanganini, qayerda joylashganini va yaqinda dori yoki parvarish vositalari o‘zgarganini yozing. Yuz shishi yoki nafas qisilishida 103 yoki 112 ga qo‘ng‘iroq qiling.',
      recommendedSpecialist: 'Dermatolog',
      matchedDoctor: null,
    }
  }

  if (has('yo‘tal', 'yo`tal', 'йота', 'кашел', 'nafas qis', 'дышать')) {
    return {
      reply: russian
        ? 'При кашле важны его длительность, температура и наличие одышки. При выраженном затруднении дыхания или посинении губ немедленно звоните 103 или 112.'
        : 'Yo‘talda uning davomiyligi, harorat va nafas qisishi bor-yo‘qligini kuzating. Nafas olish jiddiy qiyinlashsa yoki lablar ko‘karsa, darhol 103 yoki 112 ga qo‘ng‘iroq qiling.',
      recommendedSpecialist: 'Pulmonolog',
      matchedDoctor: null,
    }
  }

  if (has('tizza', 'suyak', 'bo‘g‘im', 'bo`g`im', 'спин', 'сустав', 'колен')) {
    return {
      reply: russian
        ? 'При боли в суставе или спине укажите место, длительность и была ли травма. Невозможность двигать конечностью, сильная травма или быстро нарастающий отёк требуют срочной медицинской оценки.'
        : 'Bo‘g‘im yoki bel og‘rig‘ida qayeri og‘riyotgani, qancha davom etayotgani va jarohat bo‘lgan-bo‘lmaganini yozing. A’zoni qimirlata olmaslik, kuchli jarohat yoki tez kattalashayotgan shishda shoshilinch tibbiy ko‘rik kerak.',
      recommendedSpecialist: 'Ortoped',
      matchedDoctor: null,
    }
  }

  if (has('hayz', 'homilador', 'гинек', 'месяч', 'беремен')) {
    return {
      reply: russian
        ? 'Опишите симптом и как давно он появился. При сильном кровотечении, резкой боли или обмороке немедленно обращайтесь за экстренной помощью.'
        : 'Alomatni va qachondan beri davom etayotganini yozing. Kuchli qon ketishi, keskin og‘riq yoki hushdan ketishda darhol shoshilinch yordamga murojaat qiling.',
      recommendedSpecialist: 'Ginekolog',
      matchedDoctor: null,
    }
  }

  if (has('tish', 'milk', 'зуб', 'десн')) {
    return {
      reply: russian
        ? 'При зубной боли запишитесь к стоматологу. Укажите, есть ли отёк, температура или травма; при быстро нарастающем отёке лица обратитесь за срочной помощью.'
        : 'Tish og‘rig‘ida stomatolog ko‘rigiga yoziling. Shish, harorat yoki jarohat bor-yo‘qligini kuzating; yuz shishi tez kuchaysa, shoshilinch yordamga murojaat qiling.',
      recommendedSpecialist: 'Stomatolog',
      matchedDoctor: null,
    }
  }

  if (has('dori', 'лекар', 'harorat', 'температур', 'og‘riq', 'ogriq', 'боль', 'kasal', 'болею', 'аллерг')) {
    return {
      reply: russian
        ? 'Опишите симптом, возраст, как давно он начался и какие лекарства уже принимаете. Я могу дать только общую информацию: не ставлю диагноз и не назначаю препараты или дозировки. При ухудшении обратитесь к врачу.'
        : 'Alomatni, yoshingizni, qachondan beri davom etayotganini va qabul qilayotgan dorilaringizni yozing. Men faqat umumiy ma’lumot bera olaman: tashxis qo‘ymayman va dori yoki doza belgilamayman. Ahvol yomonlashsa, shifokorga murojaat qiling.',
      recommendedSpecialist: 'Terapevt',
      matchedDoctor: null,
    }
  }

  if (has('salom', 'assalomu', 'Здравствуйте', 'привет')) {
    return {
      reply: russian
        ? 'Здравствуйте! Опишите симптом, когда он появился и есть ли температура. Я помогу с общей информацией и выбором специалиста, но не заменяю врача.'
        : 'Assalomu alaykum! Alomatingizni, qachon boshlanganini va harorat bor-yo‘qligini yozing. Umumiy ma’lumot va mutaxassis tanlashda yordam beraman, ammo shifokor o‘rnini bosa olmayman.',
      recommendedSpecialist: null,
      matchedDoctor: null,
    }
  }

  return {
    reply: russian
      ? 'Я отвечаю только на вопросы о здоровье, симптомах, лекарствах и профилактике. Опишите, пожалуйста, что вас беспокоит, как давно и насколько сильно.'
      : 'Men faqat salomatlik, alomatlar, dorilar va kasalliklarning oldini olish haqidagi savollarga javob beraman. Sizni nima bezovta qilayotganini, qachondan beri va qanchalik kuchli ekanini yozing.',
    recommendedSpecialist: null,
    matchedDoctor: null,
  }
}

export default async function handler(request, response) {
  if (request.method !== 'POST') return response.status(405).json({ error: 'Faqat POST so‘rovi qabul qilinadi.' })

  const ip = String(request.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim()
  if (!isAllowedRequest(ip)) return response.status(429).json({ error: 'So‘rovlar soni oshdi. Bir daqiqadan so‘ng qayta urinib ko‘ring.' })

  const message = String(request.body?.message || '').trim().slice(0, 1200)
  const history = Array.isArray(request.body?.history) ? request.body.history.slice(-8) : []
  const doctors = Array.isArray(request.body?.availableDoctors) ? request.body.availableDoctors.slice(0, 8) : []
  if (!message) return response.status(400).json({ error: 'Savol matnini kiriting.' })

  if (!process.env.OPENAI_API_KEY) return response.json(localReply(message, doctors))

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    const result = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `Siz klinikaning AI yordamchisisiz, shifokor emassiz. Faqat tibbiy mavzularda, foydalanuvchining o‘zbek yoki rus tilida javob bering. Tashxis, shaxsiy retsept yoki dori dozasini bermang. Hayot uchun xavfli belgilar bo‘lsa 103 yoki 112 ga yo‘naltiring. Aniqlashtiruvchi savol bering. Faqat quyidagi mutaxassisni tavsiya qiling: ${specialists.join(', ')}. Mavjud shifokorlar: ${JSON.stringify(doctors)}; mavjud bo‘lmagan shifokorni uydirmang. JSON qaytaring: {"reply":"...","recommendedSpecialist":"mutaxassis yoki null","matchedDoctor":"mavjud shifokor ismi yoki null"}.`,
        },
        ...history.map((item) => ({ role: item.role === 'assistant' ? 'assistant' : 'user', content: String(item.text || '').slice(0, 1200) })),
        { role: 'user', content: message },
      ],
    })

    const data = JSON.parse(result.choices[0]?.message?.content || '{}')
    const matchedDoctor = doctors.find((doctor) => doctor.name === data.matchedDoctor) || null
    return response.json({
      reply: String(data.reply || '').slice(0, 3000) || localReply(message, doctors).reply,
      recommendedSpecialist: specialists.includes(data.recommendedSpecialist) ? data.recommendedSpecialist : null,
      matchedDoctor,
    })
  } catch (error) {
    console.error('Vercel AI Doctor request failed:', error?.status, error?.code)
    return response.json(localReply(message, doctors))
  }
}
