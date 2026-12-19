// ============================================================
// WEATHER CONTROLLER — Jonli ob-havo va agro-ogohlantirish
// Open-Meteo (bepul, API kalit kerak emas) dan foydalanadi.
// GET /api/weather?region=Samarqand
// ============================================================
const REGION_COORDS = {
  Andijon: { lat: 40.7829, lon: 72.3442 },
  Buxoro: { lat: 39.7681, lon: 64.4213 },
  "Farg'ona": { lat: 40.3864, lon: 71.7864 },
  Jizzax: { lat: 40.1158, lon: 67.8422 },
  Xorazm: { lat: 41.55, lon: 60.6333 },
  Namangan: { lat: 40.9983, lon: 71.6726 },
  Navoiy: { lat: 40.0844, lon: 65.3792 },
  Qashqadaryo: { lat: 38.8606, lon: 65.7891 },
  "Qoraqalpog'iston Respublikasi": { lat: 42.4531, lon: 59.6103 },
  Samarqand: { lat: 39.627, lon: 66.975 },
  Sirdaryo: { lat: 40.4897, lon: 68.7842 },
  Surxondaryo: { lat: 37.2242, lon: 67.2783 },
  Toshkent: { lat: 41.2995, lon: 69.2401 },
  "Toshkent shahri": { lat: 41.2995, lon: 69.2401 },
};

// WMO ob-havo kodini o'zbekcha tavsifga aylantirish
const describeWeather = (code) => {
  if (code === 0) return 'Ochiq';
  if ([1, 2].includes(code)) return 'Kam bulutli';
  if (code === 3) return 'Bulutli';
  if ([45, 48].includes(code)) return 'Tuman';
  if ([51, 53, 55, 56, 57].includes(code)) return 'Mayda yomg\'ir';
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'Yomg\'ir';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Qor';
  if ([95, 96, 99].includes(code)) return 'Momaqaldiroq';
  return 'Aniqlanmagan';
};

// Ob-havoga qarab agro-maslahat
const buildAdvice = (temperature, precipitation, code) => {
  const isRain = precipitation > 0.1 || [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(code);
  const isSnow = [71, 73, 75, 77, 85, 86].includes(code);

  if (temperature <= 0 || isSnow) {
    return {
      type: 'danger',
      text: "Sovuq urish xavfi bor! Ko'chatlarni himoyalang, issiqxonani yoping.",
    };
  }
  if (isRain) {
    return {
      type: 'info',
      text: "Yomg'ir yog'moqda. Bugun sug'orish shart emas.",
    };
  }
  if (temperature >= 32) {
    return {
      type: 'warn',
      text: "Havo juda issiq. Ko'chatlarni ertalab yoki kechqurun sug'oring, soyada saqlang.",
    };
  }
  if (temperature >= 20) {
    return {
      type: 'good',
      text: "Sug'orish va ko'chat ekish uchun qulay vaqt.",
    };
  }
  if (temperature < 10) {
    return {
      type: 'warn',
      text: "Havo salqin. Issiqqa talabchan ko'chatlarni issiqxonada saqlang.",
    };
  }
  return {
    type: 'good',
    text: "Ob-havo mo'tadil. Bog' va dala ishlari uchun qulay kun.",
  };
};

// GET /api/weather?region=...
const getWeather = async (req, res) => {
  try {
    const region = typeof req.query.region === 'string' ? req.query.region.trim() : '';
    const coords = REGION_COORDS[region] || REGION_COORDS.Toshkent;
    const resolvedRegion = REGION_COORDS[region] ? region : 'Toshkent';

    const url =
      'https://api.open-meteo.com/v1/forecast' +
      `?latitude=${coords.lat}&longitude=${coords.lon}` +
      '&current=temperature_2m,wind_speed_10m,precipitation,weather_code' +
      '&timezone=Asia%2FTashkent';

    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) {
      return res.status(502).json({ ok: false, message: "Ob-havo ma'lumotini olish imkoni bo'lmadi" });
    }

    const data = await response.json();
    const current = data?.current || {};
    const temperature = Number(current.temperature_2m ?? 0);
    const windSpeed = Number(current.wind_speed_10m ?? 0);
    const precipitation = Number(current.precipitation ?? 0);
    const weatherCode = Number(current.weather_code ?? 0);

    const advice = buildAdvice(temperature, precipitation, weatherCode);

    return res.json({
      ok: true,
      weather: {
        region: resolvedRegion,
        temperature,
        windSpeed,
        precipitation,
        weatherCode,
        condition: describeWeather(weatherCode),
        advice: advice.text,
        adviceType: advice.type,
      },
    });
  } catch (error) {
    return res.status(502).json({
      ok: false,
      message: "Ob-havo xizmatiga ulanib bo'lmadi. Keyinroq urinib ko'ring",
    });
  }
};

module.exports = { getWeather, REGION_COORDS };
