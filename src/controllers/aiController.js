// ============================================================
// AI AGRO-MASLAHATCHI CONTROLLER
// POST /api/ai/ask — foydalanuvchi savoliga o'zbek tilida javob.
// GROQ_API_KEY yoki OPENAI_API_KEY bo'lsa AI ishlatiladi,
// bo'lmasa (yoki xatolik bo'lsa) tayyor bilimlar bazasi ishlatiladi.
// ============================================================

// ---------- Tayyor javoblar bazasi (fallback) ----------
// Har bir mavzu: kalit so'zlar + tushunarli o'zbekcha javob.
const KNOWLEDGE_BASE = [
  {
    keywords: ['sargay', "sarg'ay", 'barg sarg', 'sariq', 'bargi sarg'],
    answer:
      "Barg sarg'ayishi ko'pincha quyidagi sabablardan bo'ladi:\n\n" +
      "1. Sug'orishdagi xatolik — tuproq juda quruq yoki suv bosib ketgan. Tuproqning 5-10 sm chuqurligini barmoq bilan tekshiring: nam bo'lsa, sug'orishni kamaytiring; quruq bo'lsa, muntazam sug'oring.\n" +
      "2. Ozuqa yetishmasligi — azot kam bo'lsa, yosh barglar sarg'ayadi; temir kam bo'lsa, yosh barglar orasida tomirlar yashil qolib, orasi oqaradi. Har daraxtga 100-200 g azotli o'g'it (karbamid) yoki temir xelati (temir kuporosi) eritmasini seping.\n" +
      "3. Kasallik yoki zararkunanda — barglarda dog'lar, o'rgimchak inlari yoki barg ustida mayda hasharot bo'lsa, tegishli insektitsid yoki fungitsid qo'llang.\n" +
      "4. Haddan tashqari quruq havo yoki issiqlik — ayniqsa issiq kunlarda barglarni kuzatib turing.\n\n" +
      "Birinchi qadam: kasal barglarni uzib tashlang va olib ketib yoqing. Keyin sug'orish va o'g'itlash tartibini tekshiring.",
  },
  {
    keywords: ['ekish', "ko'chat", 'kochat', 'qachon ek'],
    answer:
      "Ko'chat ekishning asosiy qoidalari:\n\n" +
      "• Eng yaxshi vaqt — erta bahor (mart-aprel, tuproq 10-12°C isiganda) va kuz (oktabr-noyabr, barg to'kilgandan keyin).\n" +
      "• Ekish teshigi ko'chat ildizidan 1,5-2 barobar keng bo'lsin. Tubiga chirigan go'ng yoki kompost soling.\n" +
      "• Ko'chatning ildiz bo'g'zi (payvand joyi) tuproq sathidan 3-5 sm baland turishi kerak.\n" +
      "• Ekishdan keyin yaxshilab sug'oring va tayanch qoziq qo'yib bog'lang.\n" +
      "• Samarqand kabi iqlimda olma, o'rik, gilos, uzum ko'chatlarini erta bahorda ekish eng ishonchli. Issiq va quruq yozga chidamli navlarni tanlang.",
  },
  {
    keywords: ["o'g'it", 'ogit', 'o`g`it', "o'g'itlash", 'azot', 'fosfor', 'kaliy'],
    answer:
      "O'g'itlash tartibi (o'rtacha mevali daraxt uchun):\n\n" +
      "• Bahor (mart-aprel): azotli o'g'it (karbamid yoki selitra) 150-250 g — barg va novdalar o'sishi uchun.\n" +
      "• Gulga kirishdan oldin: fosfor (superfosfat) 200-300 g va kaliy (kaliy tuzi) 150-200 g.\n" +
      "• Yoz o'rtasida: faqat kaliyli va fosforli o'g'it, azotni kamaytiring.\n" +
      "• Kuz (oktabr-noyabr): chirigan go'ng 20-30 kg yoki kompost, fosfor-kaliyli o'g'it — qishga tayyorgarlik.\n" +
      "• O'g'itni daraxt tanasidan 30-50 sm uzoqda, tana aylanasi bo'ylab tuproqqa aralashtirib soling va sug'oring.\n\n" +
      "Tuproq tahlili bo'lsa, aniq miqdorni shunga qarab belgilang.",
  },
  {
    keywords: ['sugor', "sug'or", 'suv', 'sugorish'],
    answer:
      "Sug'orish bo'yicha maslahat:\n\n" +
      "• Ko'chat ekilgandan keyin birinchi yili har 7-10 kunda, keyin har 15-20 kunda sug'oring.\n" +
      "• Issiq yozda ertalab yoki kechqurun sug'oring; kunduzi issiqda sug'ormang.\n" +
      "• Bitta daraxtga 20-40 litr suv yetadi. Tuproq 30-40 sm namlanishi kerak.\n" +
      "• Tuproq yuzasini somon yoki o't bilan mulchalasangiz, namlik uzoq saqlanadi.\n" +
      "• Suv daraxt tanasiga tegmasin — ildiz atrofiga quying.",
  },
  {
    keywords: ['kasallik', 'shira', 'zamburug', 'qurt', 'hasharot', 'zararkunanda', 'parsha', "kospirt"],
    answer:
      "Kasallik va zararkunandalarga qarshi kurash:\n\n" +
      "1. Bargda oq kul yoki kulrang dog'lar bo'lsa (kospirt/zamburug') — kasal shoxlarni kesib yoqing, mis kuporosi yoki oltingugurtli fungitsid sepang.\n" +
      "2. Barg ostida mayda yashil bitlar (shira) bo'lsa — sovun eritmasi yoki insektitsid (masalan, aktara turidagi) bilan ishlov bering.\n" +
      "3. Barglar teshilgan yoki o'ralgan bo'lsa — qurt yoki barg burmalovchini qo'lda yig'ish yoki biologik dorilar bilan yo'q qilish mumkin.\n" +
      "4. Har doim kasal barg va shoxlarni daraxt ostidan tozalab, yoqib tashlang.\n\n" +
      "Dori sepayotganda himoya qo'lqapi va niqob taqing, yorliqdagi dozaga rioya qiling. Ishlovdan keyin ertasi kuni yomg'ir yog'sa, takrorlash kerak.",
  },
  {
    keywords: ['qish', 'qishlash', 'sovuq', 'muzlash'],
    answer:
      "Daraxtlarni qishga tayyorlash:\n\n" +
      "• Tana va pastki shoxlarni oqlash (ohak + mis kuporosi eritmasi) — sovuq va quyosh kuydirishidan himoya qiladi.\n" +
      "• Tana atrofiga chirigan go'ng yoki mulcha solib, 10-15 sm qalinlikda yoping.\n" +
      "• Yosh ko'chatlarni qamish, somon yoki mato bilan o'rab qo'ying.\n" +
      "• Kuzda sug'orishni kamaytiring, ortiqcha azot bermang — yosh novdalar qishga chidamsiz bo'lib qoladi.\n" +
      "• Bahorga qadar kasal va quruq shoxlarni kesib tashlagan bo'ling.",
  },
  {
    keywords: ['budash', 'kesish', 'butash', 'shox'],
    answer:
      "Daraxtlarni budash qoidalari:\n\n" +
      "• Asosan erta bahorda (mart-aprel, kurtak ochilishidan oldin) budang.\n" +
      "• Avval quruq, kasal, bir-biriga tegib turgan va ichkariga o'sgan shoxlarni oling.\n" +
      "• Markaziy o'qni ochiq qoldirib, tojni yorug'lik o'tadigan shaklga keltiring.\n" +
      "• Katta shoxlarni bir yilda 1/3 qismidan ko'p olmang.\n" +
      "• Kesilgan joylarni bog' bo'yog'i yoki maxsus malham bilan yoping.",
  },
  {
    keywords: ['tomat', 'bodring', 'pomidor', 'poliz', 'sabzavot'],
    answer:
      "Sabzavot (tomat, bodring) yetishtirish bo'yicha maslahat:\n\n" +
      "• Ko'chatni tuproq 12-15°C isiganda (aprel oxiri — may) ekib, 50-60 sm qadam bilan joylashtiring.\n" +
      "• Yosh ko'chatlarni qattiqlashtirib, ochiq havoga 5-7 kun oldin ko'niktiring.\n" +
      "• Sug'orish muntazam bo'lsin, ertalab ildiz ostiga quying.\n" +
      "• Har 2-3 haftada azot-fosfor-kaliyli kompleks o'g'it bering; gullaganda kaliyli o'g'it qo'shing.\n" +
      "• Oyog'ida o'sadigan navlarga tayanch qoziq qo'ying, pastki barglarni olib tashlang.",
  },
  {
    keywords: ['uzum', 'tok'],
    answer:
      "Uzum ko'chati parvarishi:\n\n" +
      "• Erta bahorda ekish: ekish teshigiga chirigan go'ng va 100-150 g fosfor-kaliyli o'g'it soling.\n" +
      "• Birinchi yili bitta yoki ikkita kuchli novdani qoldirib, qolganini olib tashlang.\n" +
      "• Muntazam sug'oring, lekin ildiz bo'g'zi chirimasin — suvni tana atrofiga quymang.\n" +
      "• Kasalliklarga qarshi (mildyu, oidium) erta bahorda mis kuporosi va oltingugurtli preparatlar bilan ishlov bering.\n" +
      "• Qishda tokni tuproq yoki somon bilan yopib qo'ying.",
  },
];

const DEFAULT_ANSWER =
  "Savolingizni tushundim. Hozircha aniq tayyor javob topa olmadim, lekin quyidagi umumiy maslahatlar yordam beradi:\n\n" +
  "• Daraxt yoki ko'chat holatini kuzating: barg rangi, yoshi, tuproq namligi.\n" +
  "• Sug'orish muntazam va tuproq namiga qarab bo'lsin.\n" +
  "• O'g'itlashni faslga moslashtiring: bahorda azot, yozda fosfor-kaliy, kuzda chirigan go'ng.\n" +
  "• Kasal barg va shoxlarni o'z vaqtida olib tashlab, yoqib tashlang.\n\n" +
  "Savolni aniqroq yozsangiz (mahsulot nomi, belgisi, hudud), yanada foydali javob beraman.";

// Savol matniga mos tayyor javobni topish
const findFallbackAnswer = (question) => {
  const q = question.toLowerCase();
  let best = null;
  let bestScore = 0;

  for (const item of KNOWLEDGE_BASE) {
    let score = 0;
    for (const keyword of item.keywords) {
      if (q.includes(keyword)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }

  return best ? best.answer : DEFAULT_ANSWER;
};

// ---------- AI API orqali javob olish ----------
const SYSTEM_PROMPT =
  "Sen 'Yaqinda' agro platformasining AI Agro-Maslahatchisi san. " +
  "Fermerlar va dehqonlarga ko'chat ekish, parvarishlash, sug'orish, o'g'itlash, " +
  "kasallik va zararkunandalarga qarshi kurashish, qishlash va budash bo'yicha " +
  "faqat o'zbek tilida, sodda, aniq va amaliy maslahat ber. " +
  "Javobni qisqa qadamlar yoki ro'yxat ko'rinishida yoz. Xavfli yoki taqiqlanganalar haqida gapirma.";

const askAIProvider = async (question) => {
  const groqKey = process.env.GROQ_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (!groqKey && !openaiKey) return null;

  const useGroq = Boolean(groqKey);
  const url = useGroq
    ? 'https://api.groq.com/openai/v1/chat/completions'
    : 'https://api.openai.com/v1/chat/completions';
  const apiKey = useGroq ? groqKey : openaiKey;
  const model = useGroq
    ? process.env.GROQ_MODEL || 'llama-3.3-70b-versatile'
    : process.env.OPENAI_MODEL || 'gpt-4o-mini';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: question },
      ],
      temperature: 0.5,
      max_tokens: 900,
    }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`AI API xatosi (${response.status}): ${text.slice(0, 200)}`);
  }

  const data = await response.json();
  const answer = data?.choices?.[0]?.message?.content?.trim();
  if (!answer) throw new Error('AI API bo\'sh javob qaytardi');
  return answer;
};

// POST /api/ai/ask
// Body: { question: string, history?: [{ role, content }] }
const ask = async (req, res) => {
  try {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';

    if (!question) {
      return res.status(400).json({
        ok: false,
        message: 'Savol matni kiritilishi shart',
      });
    }

    if (question.length > 2000) {
      return res.status(400).json({
        ok: false,
        message: "Savol juda uzun. Iltimos, qisqartirib yuboring (2000 belgidan oshmasin)",
      });
    }

    try {
      const aiAnswer = await askAIProvider(question);
      if (aiAnswer) {
        return res.json({ ok: true, answer: aiAnswer, source: 'ai' });
      }
    } catch (error) {
      // AI API ishlamasa ham xatolik bermaymiz — fallback javob qaytaramiz
      console.error('AI provayder xatosi:', error.message);
    }

    const fallbackAnswer = findFallbackAnswer(question);
    return res.json({ ok: true, answer: fallbackAnswer, source: 'fallback' });
  } catch (error) {
    console.error('AI controller xatosi:', error.message);
    return res.status(500).json({
      ok: false,
      message: 'Serverda ichki xato yuz berdi. Keyinroq qayta urinib ko\'ring',
    });
  }
};

module.exports = { ask };
