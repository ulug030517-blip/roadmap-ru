/* Roadmap Dictionary, part 1 of 10: settings, constants, the languages (I18N, L) and the icons.
   All parts share their names. After a change: node review/app-files.js */
"use strict";

/* ---------- config ---------- */
const CFG = Object.assign({ apiUrl: "", appLink: "" }, window.ROADMAP_CONFIG || {});
const API = String(CFG.apiUrl || "").trim();
const TG = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
const inTG = !!(TG && TG.initData);

/* ---------- constants ---------- */
const ALL_LEVELS = [
  { k: "A1", n: "A1", c: "--lv-a1" },
  { k: "A2", n: "A2", c: "--lv-a2" },
  { k: "A2+", n: "A2+", c: "--lv-a2p" },
  { k: "B1", n: "B1", c: "--lv-b1" },
  { k: "B1+", n: "B1+", c: "--lv-b1p" },
  { k: "B2", n: "B2", c: "--lv-b2" },
  { k: "B2+", n: "B2+", c: "--lv-b2p" },
  { k: "C1", n: "C1–C2", c: "--lv-c" }
];
const LV = {};
ALL_LEVELS.forEach((l, i) => { l.i = i; LV[l.k] = l; });
let LEVELS = ALL_LEVELS;
const PAGE = 60;
const K_PREFS = "rmr-prefs-v1", K_PROF = "rmr-profile-v1", K_QUEUE = "rmr-queue-v1", K_DONE = "rmr-done-v1", K_OPEN = "rmr-open-v1";

/* ---------- languages ----------
   LANG = the language of the app itself (buttons, titles): Russian, Uzbek, Karakalpak or English.
   TR = the language of the translations: words, grammar rules, the bot's messages. English has none, so in the English version the student chooses TR with a second switch (trSw).
   The English texts are in en.js, which only these students load. */
const LANGS = [
  { k: "ru", n: "Русский", short: "РУ", col: 7, code: "RU" },
  { k: "uz", n: "O'zbekcha", short: "UZ", col: 10, code: "UZ" },
  { k: "kaa", n: "Qaraqalpaqsha", short: "QQ", col: 11, code: "QQ" }
];
const UI_LANGS = LANGS.concat({ k: "en", n: "English", short: "EN" });
const K_LANG = "rmr-lang-v1", K_TR = "rmr-tr-v1";
const [LANG, TR] = (() => {
  const saved = (key, list) => { let v = ""; try { v = JSON.parse(localStorage.getItem(key) || "null") || ""; } catch (e) {} return list.some(l => l.k === v) ? v : ""; };
  let tl = ""; try { tl = String(TG && TG.initDataUnsafe && TG.initDataUnsafe.user && TG.initDataUnsafe.user.language_code || navigator.language || ""); } catch (e) {}
  const guess = /^uz/i.test(tl) ? "uz" : "ru", v = saved(K_LANG, UI_LANGS) || guess;
  return [v, v === "en" ? saved(K_TR, LANGS) || guess : v];
})();
const LG = LANGS.filter(l => l.k === TR)[0];
if (LANG === "en") document.documentElement.lang = "en";
function setLang(k) {
  try {
    if (k === "en" && localStorage.getItem(K_LANG)) localStorage.setItem(K_TR, JSON.stringify(TR));      // the translations stay in the language used until now
    localStorage.setItem(K_LANG, JSON.stringify(k));
  } catch (e) {}
  location.reload();
}
function setTr(k) { try { localStorage.setItem(K_TR, JSON.stringify(k)); } catch (e) {} location.reload(); }
const I18N = {
  uz: {
    " (отвечено ": " (javob berildi: ", " Трудных: ": " Qiyin so'zlar: ", " из ": " / ",
    "% правильных ответов": "% to'g'ri javob", "%. Попробуйте ещё раз!": "%. Yana urinib ko'ring!", "(осталось": "(qoldi",
    ". К каждому вопросу — 4 варианта ответа.": ". Har bir savolga 4 ta javob varianti.",
    "В вопросе:": "Savolda:", "В выбранном наборе": "Tanlangan to'plamda", "В этом наборе нет слов": "Bu to'plamda so'z yo'q",
    "В этом наборе нет слов с переводом": "Bu to'plamda tarjimali so'z yo'q", "Верно!": "To'g'ri!", "Верно:": "To'g'ri:",
    "Весь юнит": "Butun unit", "Вопрос": "Savol", "Вопросов:": "Savollar:", "Все": "Hammasi",
 "Вы просмотрели все": "Hammasini ko'rib chiqdingiz:",
    "Выберите английский вариант:": "Inglizcha variantni tanlang:", "Выберите другой уровень или юнит.": "Boshqa daraja yoki unitni tanlang.",
    "Выберите перевод на русский:": "O'zbekcha tarjimasini tanlang:", "Выберите свою группу из списка": "Ro'yxatdan guruhingizni tanlang",
    "Выйти": "Chiqish", "Выучено:": "O'rganildi:", "Группа": "Guruh", "Давайте ещё потренируемся": "Keling, yana mashq qilamiz",
    "Давайте познакомимся": "Keling, tanishib olamiz", "Для задания нужно не меньше": "Topshiriq uchun kamida", "Ещё раз": "Yana bir bor",
    "Завершить": "Tugatish",
    "Задание выполнено! Учитель увидит результат.": "Topshiriq bajarildi! O'qituvchi natijani ko'radi.", "Задание:": "Topshiriq:",
    "Заданий пока нет": "Hozircha topshiriq yo'q", "Знаю": "Bilaman", "Изменить": "O'zgartirish",
    "Имя Фамилия": "Ism Familiya", "Имя и фамилия": "Ism va familiya", "Искать на всех уровнях (": "Barcha darajalarda qidirish (",
    "Как в учебнике": "Darslikdagidek", "Карточки": "Kartochkalar",
 "Молодец!": "Barakalla!", "Нажмите на карточку, чтобы перевернуть её.": "Kartochkani aylantirish uchun ustiga bosing.",
    "Напишите имя И фамилию через пробел, например: Анна Иванова": "Ism VA familiyangizni bo'sh joy bilan yozing, masalan: Aziza Karimova",
    "Начать": "Boshlash", "Начать сначала": "Qaytadan boshlash", "Начать тест": "Testni boshlash",
    "Не удалось загрузить задания. Проверьте интернет и попробуйте ещё раз.": "Topshiriqlarni yuklab bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.",
    "Недостаточно слов для теста": "Test uchun so'zlar yetarli emas", "Неплохо": "Yomon emas", "Нет связи": "Aloqa yo'q",
    "Ничего не найдено": "Hech narsa topilmadi", "Новый тест": "Yangi test", "Нужно ": "Kerak: ",
    "Нужно минимум 4 слова с переводом.": "Kamida 4 ta tarjimali so'z kerak.", "Обновить": "Yangilash",
    "Отличный результат!": "A'lo natija!", "Отмена": "Bekor qilish", "Очистить поиск": "Qidiruvni tozalash",
    "Перевернуть карточку": "Kartochkani aylantirish", "Перемешать": "Aralashtirish", "Повторить": "Takrorlash",
    "Повторить ошибки на карточках": "Xatolarni kartochkalarda takrorlash", "Повторить трудные слова": "Qiyin so'zlarni takrorlash",
    "Поиск слова": "So'z qidirish", "Поиск: по-английски или по-русски": "Qidiruv: inglizcha yoki o'zbekcha",
    "Показать все": "Hammasini ko'rsatish", "Показать ещё": "Yana ko'rsatish",
    "Попробуйте написать иначе или выберите другой уровень.": "Boshqacha yozib ko'ring yoki boshqa darajani tanlang.",
    "Посмотреть результат": "Natijani ko'rish", "Правильный ответ: ": "To'g'ri javob: ", "Проверьте себя": "O'zingizni sinang",
    "Пройти ещё раз": "Yana bir bor topshirish", "Прослушать": "Tinglash", "Разделы": "Bo'limlar",
    "Следующий вопрос": "Keyingi savol", "Слова с ошибками": "Xato qilingan so'zlar", "Словарь": "Lug'at", "Сначала:": "Avval:",
    "Сохранить": "Saqlash", "Срок:": "Muddat:",
    "Тест": "Test", "Уровень": "Daraja", "Уровни": "Darajalar", "Уроки": "Darslar", "Ученик": "O'quvchi",
    "Учитель будет видеть, какие задания вы выполнили. Напишите своё настоящее имя.": "O'qituvchi qaysi topshiriqlarni bajarganingizni ko'radi. Haqiqiy ismingizni yozing.",
    "Хороший результат!": "Yaxshi natija!", "Юниты": "Unitlar", "Юниты ·": "Unitlar ·", "все юниты": "barcha unitlar", "из": "/",
    "набрать не меньше ": "natija kamida ", "например: A1 — вечер": "masalan: A1 — kechki", "перевод не добавлен": "tarjima qo'shilmagan",
    "перевод пока не добавлен": "tarjima hali qo'shilmagan", "пройти все карточки": "barcha kartochkalarni o'tish",
    "результат": "natija", "результата": "natija", "результатов": "natija", "слов": "so'z", "слова": "so'z", "слово": "so'z",
    "— выберите группу —": "— guruhni tanlang —", "✓ Выполнено": "✓ Bajarildi",
    "✓ Задание выполнено — учитель увидит результат.": "✓ Topshiriq bajarildi — o'qituvchi natijani ko'radi.",
    "Язык": "Til",
    "день": "kun", "дня": "kun", "дней": "kun", "подряд": "ketma-ket", "Так держать!": "Shunday davom eting!",
    "Дневная цель выполнена! 🎉": "Kunlik maqsad bajarildi! 🎉", "Серия и цель на сегодня": "Seriya va bugungi maqsad",
    "Начните серию сегодня!": "Bugun seriyani boshlang!", "Цель на сегодня:": "Bugungi maqsad:", "правильных ответов": "to'g'ri javob",
    "Напишите своё имя": "Ismingizni yozing", "Ваше имя": "Ismingiz", "Имя": "Ism",
    "Рейтинг": "Reyting", "Эта неделя": "Shu hafta", "Всё время": "Barcha vaqt",
    "Недельный рейтинг начинается заново каждый понедельник, но ваши очки не пропадают — все они сохраняются в рейтинге «Всё время».": "Haftalik reyting har dushanba qaytadan boshlanadi, lekin ochkolaringiz yo'qolmaydi — ularning hammasi «Barcha vaqt» reytingida saqlanadi.",
    "У вас всего:": "Sizda jami:", "место": "o'rin", "Смотреть «Всё время»": "«Barcha vaqt»ni ko'rish",
    "⭐ Восходящая звезда": "⭐ Yangi yulduz",
    "🏅 Мастер слов": "🏅 So'z ustasi",
    "🎖 Знаток": "🎖 Bilimdon",
    "🏛 Легенда": "🏛 Afsona",
    "👑 Чемпион": "👑 Chempion",
    "🌟 Серебряная звезда": "🌟 Kumush yulduz",
    "🔥 Бронзовый герой": "🔥 Bronza qahramon",
    "Алмаз": "Olmos",
    "Награда недели!": "Hafta mukofoti!", "{n} место за неделю": "Haftada {n}-o'rin", "Медаль останется в вашем профиле навсегда.": "Medal profilingizda abadiy qoladi.",
    "Новый титул!": "Yangi unvon!", "У вас больше всех недельных побед!": "Haftalik g'alabalaringiz hammadan ko'p!", "Вы в тройке лучших за всё время!": "Siz barcha vaqt reytingida eng yaxshi uchtalikdasiz!",
    "{n} подряд!": "Ketma-ket {n} ta!", "Анимации": "Animatsiyalar", "Включены": "Yoqilgan", "Меньше": "Kamroq",
    "«Меньше» — для медленных телефонов или если анимации отвлекают.": "«Kamroq» — sekin telefonlar uchun yoki animatsiyalar chalg'itsa.",
    "Мои награды": "Mening mukofotlarim",
    "золото": "oltin",
    "серебро": "kumush",
    "бронза": "bronza",
    "Пока нет титулов. Займите 1, 2 или 3 место за неделю — и получите первую медаль!": "Hozircha unvonlar yo'q. Haftada 1, 2 yoki 3-o'rinni egallang — va birinchi medalingizni oling!",
    "До титула {t} осталось призовых мест: {n}": "{t} unvonigacha qolgan sovrinli o'rinlar: {n}",
    "Вы получили самый высокий титул!": "Siz eng yuqori unvonni oldingiz!",
    "Как получить награды": "Mukofotlarni qanday olish mumkin",
    "Медаль — за 1, 2 или 3 место в рейтинге недели. Медали остаются навсегда.": "Medal — haftalik reytingda 1, 2 yoki 3-o'rin uchun. Medallar abadiy qoladi.",
    "призовых мест.": "ta sovrinli o'rin.",
    "сейчас 1, 2 и 3 место в рейтинге за всё время.": "hozir barcha vaqt reytingida 1, 2 va 3-o'rinda turganlar.",
    "у кого больше всех побед (1 мест) за недели.": "haftalik g'alabalari (1-o'rinlari) eng ko'p bo'lgan o'quvchi.",
    "Очки: 1 за каждый правильный ответ в тесте слов и 2 — в упражнениях по грамматике и функциям. Чем больше тренируетесь, тем выше место!": "Ochkolar: so'z testidagi har bir to'g'ri javob uchun 1, grammatika va funksiya mashqlarida esa 2. Qancha ko'p mashq qilsangiz, o'rningiz shuncha yuqori!",
    "Загружаем рейтинг…": "Reyting yuklanmoqda…", "Не удалось загрузить рейтинг. Проверьте интернет и попробуйте ещё раз.": "Reytingni yuklab bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.",
    "Пока здесь пусто": "Hozircha bo'sh", "На этой неделе ещё никто не прошёл тест. Станьте первым!": "Bu hafta hali hech kim test topshirmadi. Birinchi bo'ling!",
    "Пройдите тест — и вы появитесь в рейтинге.": "Test topshiring — va reytingda paydo bo'lasiz.", "вы": "siz", "очков": "ochko",
    "Вас пока нет в рейтинге — пройдите тест, чтобы получить очки!": "Siz hali reytingda yo'qsiz — ochko olish uchun test topshiring!",
    "Roadmap — серия учебников издательства Pearson. Список слов составлен по этим учебникам; переводы, толкования и примеры подготовлены преподавателями.": "Roadmap — Pearson nashriyotining darsliklar turkumi. So'zlar ro'yxati shu darsliklar asosida tuzilgan; tarjimalar, izohlar va misollar o'qituvchilar tomonidan tayyorlangan."
  },
  kaa: {
    " (отвечено ": " (juwap berildi: ", " Трудных: ": " Qıyın sózler: ", " из ": " / ",
    "% правильных ответов": "% durıs juwap", "%. Попробуйте ещё раз!": "%. Jáne bir ret urınıp kóriń!", "(осталось": "(qaldı",
    ". К каждому вопросу — 4 варианта ответа.": ". Hár bir sorawǵa 4 juwap variantı.",
    "В вопросе:": "Sorawda:", "В выбранном наборе": "Tańlanǵan toplamda", "В этом наборе нет слов": "Bul toplamda sóz joq",
    "В этом наборе нет слов с переводом": "Bul toplamda awdarması bar sóz joq", "Верно!": "Durıs!", "Верно:": "Durıs:",
    "Весь юнит": "Pútkil unit", "Вопрос": "Soraw", "Вопросов:": "Sorawlar:", "Все": "Barlıǵı",
 "Вы просмотрели все": "Barlıǵın kórip shıqtıńız:",
    "Выберите английский вариант:": "Inglisshe variantın tańlań:", "Выберите другой уровень или юнит.": "Basqa dárejeni yamasa unitti tańlań.",
    "Выберите перевод на русский:": "Qaraqalpaqsha awdarmasın tańlań:", "Выберите свою группу из списка": "Dizimnen toparıńızdı tańlań",
    "Выйти": "Shıǵıw", "Выучено:": "Úyrenildi:", "Группа": "Topar", "Давайте ещё потренируемся": "Keliń, jáne shınıǵayıq",
    "Давайте познакомимся": "Keliń, tanısıp alayıq", "Для задания нужно не меньше": "Tapsırma ushın keminde", "Ещё раз": "Jáne bir ret",
    "Завершить": "Tamamlaw",
    "Задание выполнено! Учитель увидит результат.": "Tapsırma orınlandı! Muǵallim nátiyjeni kóredi.", "Задание:": "Tapsırma:",
    "Заданий пока нет": "Házirshe tapsırma joq", "Знаю": "Bilemen", "Изменить": "Ózgertiw",
    "Имя Фамилия": "Atı Familiyası", "Имя и фамилия": "Atı hám familiyası", "Искать на всех уровнях (": "Barlıq dárejelerde izlew (",
    "Как в учебнике": "Sabaqlıqtaǵıday", "Карточки": "Kartochkalar",
 "Молодец!": "Bárekella!", "Нажмите на карточку, чтобы перевернуть её.": "Kartochkanı awdarıw ushın onı basıń.",
    "Напишите имя И фамилию через пробел, например: Анна Иванова": "Atıńız HÁM familiyańızdı bos orın menen jazıń, mısalı: Aygúl Seytmuratova",
    "Начать": "Baslaw", "Начать сначала": "Qaytadan baslaw", "Начать тест": "Testti baslaw",
    "Не удалось загрузить задания. Проверьте интернет и попробуйте ещё раз.": "Tapsırmalardı júklew múmkin bolmadı. Internetti tekserip, qaytadan urınıp kóriń.",
    "Недостаточно слов для теста": "Test ushın sózler jetkiliksiz", "Неплохо": "Jaman emes", "Нет связи": "Baylanıs joq",
    "Ничего не найдено": "Hesh nárse tabılmadı", "Новый тест": "Jańa test", "Нужно ": "Kerek: ",
    "Нужно минимум 4 слова с переводом.": "Keminde 4 awdarması bar sóz kerek.", "Обновить": "Jańalaw",
    "Отличный результат!": "Ájayıp nátiyje!", "Отмена": "Biykar etiw", "Очистить поиск": "Izlewdi tazalaw",
    "Перевернуть карточку": "Kartochkanı awdarıw", "Перемешать": "Aralastırıw", "Повторить": "Tákirarlaw",
    "Повторить ошибки на карточках": "Qátelerdi kartochkalarda tákirarlaw", "Повторить трудные слова": "Qıyın sózlerdi tákirarlaw",
    "Поиск слова": "Sóz izlew", "Поиск: по-английски или по-русски": "Izlew: inglisshe yamasa qaraqalpaqsha",
    "Показать все": "Barlıǵın kórsetiw", "Показать ещё": "Jáne kórsetiw",
    "Попробуйте написать иначе или выберите другой уровень.": "Basqasha jazıp kóriń yamasa basqa dárejeni tańlań.",
    "Посмотреть результат": "Nátiyjeni kóriw", "Правильный ответ: ": "Durıs juwap: ", "Проверьте себя": "Ózińizdi sınap kóriń",
    "Пройти ещё раз": "Jáne bir ret tapsırıw", "Прослушать": "Tıńlaw", "Разделы": "Bólimler",
    "Следующий вопрос": "Keyingi soraw", "Слова с ошибками": "Qáte jiberilgen sózler", "Словарь": "Sózlik", "Сначала:": "Aldın:",
    "Сохранить": "Saqlaw", "Срок:": "Múddet:",
    "Тест": "Test", "Уровень": "Dáreje", "Уровни": "Dárejeler", "Уроки": "Sabaqlar", "Ученик": "Oqıwshı",
    "Учитель будет видеть, какие задания вы выполнили. Напишите своё настоящее имя.": "Muǵallim qaysı tapsırmalardı orınlaǵanıńızdı kóredi. Haqıyqıy atıńızdı jazıń.",
    "Хороший результат!": "Jaqsı nátiyje!", "Юниты": "Unitler", "Юниты ·": "Unitler ·", "все юниты": "barlıq unitler", "из": "/",
    "набрать не меньше ": "nátiyje keminde ", "например: A1 — вечер": "mısalı: A1 — keshki", "перевод не добавлен": "awdarma qosılmaǵan",
    "перевод пока не добавлен": "awdarma ele qosılmaǵan", "пройти все карточки": "barlıq kartochkalardan ótiw",
    "результат": "nátiyje", "результата": "nátiyje", "результатов": "nátiyje", "слов": "sóz", "слова": "sóz", "слово": "sóz",
    "— выберите группу —": "— topardı tańlań —", "✓ Выполнено": "✓ Orınlandı",
    "✓ Задание выполнено — учитель увидит результат.": "✓ Tapsırma orınlandı — muǵallim nátiyjeni kóredi.",
    "Язык": "Til",
    "день": "kún", "дня": "kún", "дней": "kún", "подряд": "izbe-iz", "Так держать!": "Usılay dawam etiń!",
    "Дневная цель выполнена! 🎉": "Kúnlik maqset orınlandı! 🎉", "Серия и цель на сегодня": "Seriya hám búgingi maqset",
    "Начните серию сегодня!": "Búgin seriyanı baslań!", "Цель на сегодня:": "Búgingi maqset:", "правильных ответов": "durıs juwap",
    "Напишите своё имя": "Atıńızdı jazıń", "Ваше имя": "Atıńız", "Имя": "Atı",
    "Рейтинг": "Reyting", "Эта неделя": "Usı hápte", "Всё время": "Barlıq waqıt",
    "Недельный рейтинг начинается заново каждый понедельник, но ваши очки не пропадают — все они сохраняются в рейтинге «Всё время».": "Háptelik reyting hár dúyshembi qaytadan baslanadı, biraq upaylarıńız joǵalmaydı — olardıń hámmesi «Barlıq waqıt» reytinginde saqlanadı.",
    "У вас всего:": "Sizde jámi:", "место": "orın", "Смотреть «Всё время»": "«Barlıq waqıt»tı kóriw",
    "⭐ Восходящая звезда": "⭐ Jańa juldız",
    "🏅 Мастер слов": "🏅 Sóz sheberi",
    "🎖 Знаток": "🎖 Bilimpaz",
    "🏛 Легенда": "🏛 Ápsana",
    "👑 Чемпион": "👑 Chempion",
    "🌟 Серебряная звезда": "🌟 Gúmis juldız",
    "🔥 Бронзовый герой": "🔥 Bronza qaharman",
    "Алмаз": "Almaz",
    "Награда недели!": "Hápte sıylıǵı!", "{n} место за неделю": "Háptede {n}-orın", "Медаль останется в вашем профиле навсегда.": "Medal profilińizde máńgi qaladı.",
    "Новый титул!": "Jańa ataq!", "У вас больше всех недельных побед!": "Háptelik jeńislerińiz hámmeden kóp!", "Вы в тройке лучших за всё время!": "Siz barlıq waqıt reytingindegi eń jaqsı úshlikke kirdińiz!",
    "{n} подряд!": "Izbe-iz {n}!", "Анимации": "Animaciyalar", "Включены": "Qosılǵan", "Меньше": "Azıraq",
    "«Меньше» — для медленных телефонов или если анимации отвлекают.": "«Azıraq» — áste isleytuǵın telefonlar ushın yamasa animaciyalar itibardı bólse.",
    "Мои награды": "Meniń sıylıqlarım",
    "золото": "altın",
    "серебро": "gúmis",
    "бронза": "bronza",
    "Пока нет титулов. Займите 1, 2 или 3 место за неделю — и получите первую медаль!": "Házirshe ataqlar joq. Háptede 1, 2 yamasa 3-orındı iyeleń — hám birinshi medalıńızdı alıń!",
    "До титула {t} осталось призовых мест: {n}": "{t} ataǵına shekem qalǵan sıylıqlı orınlar: {n}",
    "Вы получили самый высокий титул!": "Siz eń joqarı ataqtı aldıńız!",
    "Как получить награды": "Sıylıqlardı qalay alıw múmkin",
    "Медаль — за 1, 2 или 3 место в рейтинге недели. Медали остаются навсегда.": "Medal — háptelik reytingte 1, 2 yamasa 3-orın ushın. Medallar máńgi qaladı.",
    "призовых мест.": "sıylıqlı orın.",
    "сейчас 1, 2 и 3 место в рейтинге за всё время.": "házir barlıq waqıt reytinginde 1, 2 hám 3-orındaǵılar.",
    "у кого больше всех побед (1 мест) за недели.": "háptelik jeńisleri (1-orınları) eń kóp bolǵan oqıwshı.",
    "Очки: 1 за каждый правильный ответ в тесте слов и 2 — в упражнениях по грамматике и функциям. Чем больше тренируетесь, тем выше место!": "Ochkolar: sóz testindegi hár bir durıs juwap ushın 1, grammatika hám funkciya shınıǵıwlarında bolsa 2. Qansha kóp shınıqsańız, ornıńız sonsha joqarı!",
    "Загружаем рейтинг…": "Reyting júklenbekte…", "Не удалось загрузить рейтинг. Проверьте интернет и попробуйте ещё раз.": "Reytingti júklew múmkin bolmadı. Internetti tekserip, qayta urınıp kóriń.",
    "Пока здесь пусто": "Házirshe bos", "На этой неделе ещё никто не прошёл тест. Станьте первым!": "Bul háptede ele hesh kim test tapsırmadı. Birinshi bolıń!",
    "Пройдите тест — и вы появитесь в рейтинге.": "Test tapsırıń — hám reytingte payda bolasız.", "вы": "siz", "очков": "ochko",
    "Вас пока нет в рейтинге — пройдите тест, чтобы получить очки!": "Siz ele reytingte joqsız — ochko alıw ushın test tapsırıń!",
    "Roadmap — серия учебников издательства Pearson. Список слов составлен по этим учебникам; переводы, толкования и примеры подготовлены преподавателями.": "Roadmap — Pearson baspasınıń sabaqlıqlar seriyası. Sózler dizimi usı sabaqlıqlar tiykarında dúzilgen; awdarmalar, túsindirmeler hám mısallar muǵallimler tárepinen tayarlanǵan."
  }
};
Object.assign(I18N.uz, {
  "Упражнения": "Mashqlar", "Проверить": "Tekshirish", "К темам": "Mavzularga", "Следующая тема": "Keyingi mavzu",
  "Нажимайте на слова по порядку": "So'zlarni tartib bilan bosing", "Без ответа:": "Javobsiz:",
  "Нажмите «Проверить» ещё раз, чтобы закончить.": "Tugatish uchun «Tekshirish»ni yana bosing.",
  "Отлично! Всё верно!": "Ajoyib! Hammasi to'g'ri!", "Очень хорошо!": "Juda yaxshi!", "Хорошо! Посмотрите на ошибки.": "Yaxshi! Xatolarni ko'rib chiqing.",
  "Повторите правило и попробуйте ещё раз.": "Qoidani takrorlang va yana urinib ko'ring.", "к цели дня": "kunlik maqsadga", "до": "", "очков в рейтинг": "reyting ochkosigacha",
  "В рейтинге считается лучший результат по каждой теме за неделю.": "Reytingda har bir mavzu bo'yicha haftalik eng yaxshi natija hisoblanadi.",
  "Полезные фразы и упражнения для разговора по урокам учебника Roadmap. Нажмите на тему, чтобы открыть её.": "Roadmap darsligi darslari bo'yicha suhbat uchun foydali iboralar va mashqlar. Mavzuni ochish uchun ustiga bosing.",
  "Grammar bank, правила и упражнения по урокам учебника Roadmap. Нажмите на тему, чтобы открыть её.": "Roadmap darsligi darslari bo'yicha Grammar bank, qoidalar va mashqlar. Mavzuni ochish uchun ustiga bosing.",
  "Правило": "Qoida", "Схема": "Tuzilish", "Примеры": "Misollar",
  "Частые ошибки": "Ko'p uchraydigan xatolar", "Полезные фразы": "Foydali iboralar", "тема": "mavzu", "темы": "mavzu", "тем": "mavzu",
  "Все юниты": "Barcha unitlar", "Слова урока": "Dars so'zlari", "Темы пока не добавлены": "Mavzular hali qo'shilmagan",
  "Для этого уровня пока нет тем.": "Bu daraja uchun hali mavzular yo'q."
});
Object.assign(I18N.kaa, {
  "Упражнения": "Shınıǵıwlar", "Проверить": "Tekseriw", "К темам": "Temalarǵa", "Следующая тема": "Keyingi tema",
  "Нажимайте на слова по порядку": "Sózlerdi tártip penen basıń", "Без ответа:": "Juwapsız:",
  "Нажмите «Проверить» ещё раз, чтобы закончить.": "Tamamlaw ushın «Tekseriw»di jáne basıń.",
  "Отлично! Всё верно!": "Ájayıp! Hámmesi durıs!", "Очень хорошо!": "Júdá jaqsı!", "Хорошо! Посмотрите на ошибки.": "Jaqsı! Qátelerdi kórip shıǵıń.",
  "Повторите правило и попробуйте ещё раз.": "Qaǵıydanı tákirarlań hám jáne urınıp kóriń.", "к цели дня": "kúnlik maqsetke", "до": "", "очков в рейтинг": "reyting ochkosına shekem",
  "В рейтинге считается лучший результат по каждой теме за неделю.": "Reytingte hár bir tema boyınsha háptelik eń jaqsı nátiyje esaplanadı.",
  "Полезные фразы и упражнения для разговора по урокам учебника Roadmap. Нажмите на тему, чтобы открыть её.": "Roadmap sabaqlıǵı sabaqları boyınsha sóylesiw ushın paydalı sóz dizbekleri hám shınıǵıwlar. Temanı ashıw ushın onı basıń.",
  "Grammar bank, правила и упражнения по урокам учебника Roadmap. Нажмите на тему, чтобы открыть её.": "Roadmap sabaqlıǵı sabaqları boyınsha Grammar bank, qaǵıydalar hám shınıǵıwlar. Temanı ashıw ushın onı basıń.",
  "Правило": "Qaǵıyda", "Схема": "Dúzilis", "Примеры": "Mısallar",
  "Частые ошибки": "Jiyi ushırasatuǵın qáteler", "Полезные фразы": "Paydalı sóz dizbekleri", "тема": "tema", "темы": "tema", "тем": "tema",
  "Все юниты": "Barlıq unitler", "Слова урока": "Sabaq sózleri", "Темы пока не добавлены": "Temalar ele qosılmaǵan",
  "Для этого уровня пока нет тем.": "Bul dáreje ushın ele temalar joq."
});
/* gamification strings */
Object.assign(I18N.uz, {
  "+10 XP — упражнение впервые выполнено на 80%+.": "+10 XP — mashq birinchi marta 80%+ natija bilan bajarilsa.",
  "+15 XP — домашнее задание; +10 XP — каждая миссия дня, +15 XP — все три.": "+15 XP — uy vazifasi; +10 XP — har bir kunlik missiya, +15 XP — uchalasi uchun.",
  "+2 XP — за каждое выученное слово (верно в 3 разных дня).": "+2 XP — har bir o'rganilgan so'z uchun (3 xil kunda to'g'ri javob).",
  "+25 XP — тест по всему юниту на 80%+ (от 20 вопросов).": "+25 XP — butun unit bo'yicha test 80%+ (kamida 20 ta savol).",
  "+5 XP — тест без ошибок (от 10 вопросов).": "+5 XP — xatosiz test (kamida 10 ta savol).",
  "1 XP за каждые 10 карточек (до 10 XP в день) и XP за достижения.": "Har 10 ta kartochka uchun 1 XP (kuniga 10 XP gacha) va yutuqlar uchun XP.",
  "1 XP — каждый правильный ответ в тесте слов (один и тот же тест засчитывается до 3 раз в день).": "1 XP — so'z testidagi har bir to'g'ri javob (bitta test kuniga 3 martagacha hisoblanadi).",
  "1–3 место за неделю — медаль 🥇🥈🥉 и значок в профиле.": "Haftada 1–3-o'rin — medal 🥇🥈🥉 va profilda nishon.",
  "2 XP — каждый правильный ответ в упражнении по грамматике или функциям, но только если вы улучшили свой лучший результат.": "2 XP — grammatika yoki funksiyalar mashqidagi har bir to'g'ri javob, lekin faqat eng yaxshi natijangizni yaxshilasangiz.",
  "XP за лучший день": "eng yaxshi kundagi XP", "XP за неделю": "haftalik XP",
  "Активность за 4 недели": "4 haftalik faollik", "Ближайшие цели": "Yaqin maqsadlar",
  "Вас пока нет в этом рейтинге — выполните тест или упражнение, чтобы получить XP!": "Siz hali bu reytingda yo'qsiz — XP olish uchun test yoki mashq bajaring!",
  "Ваш английский": "Ingliz tilingiz", "Все достижения": "Barcha yutuqlar",
  "Все миссии выполнены! Бонус +{n} XP получен.": "Barcha missiyalar bajarildi! +{n} XP bonus olindi.",
  "Выполненные домашние задания от учителя.": "O'qituvchining bajarilgan uy vazifalari.",
  "Выполните все три — получите бонус +{n} XP.": "Uchalasini bajaring — +{n} XP bonus olasiz.",
  "Дневная цель: {n} правильных ответов": "Kunlik maqsad: {n} ta to'g'ri javob",
  "Дней с занятиями за 4 недели:": "4 haftada mashg'ulot kunlari:",
  "Дни подряд, когда вы занимались (лучшая серия).": "Ketma-ket shug'ullangan kunlar (eng yaxshi seriya).",
  "Дни, когда вы выполнили все 3 миссии дня.": "Kunlik 3 missiyaning hammasini bajargan kunlar.",
  "Домашние задания": "Uy vazifalari", "Достижения": "Yutuqlar",
  "За этот период ещё никто не получил XP. Станьте первым!": "Bu davrda hali hech kim XP olmagan. Birinchi bo'ling!",
  "Загружаем прогресс…": "Natijalar yuklanmoqda…", "Загружаем профиль…": "Profil yuklanmoqda…", "Закрыть": "Yopish",
  "Игровой уровень": "O'yin darajasi", "Игровой уровень за XP.": "XP bo'yicha o'yin darajasi.",
  "Игровой уровень показывает вашу активность. Уровень английского (A1, B1…) — это отдельно.": "O'yin darajasi faolligingizni ko'rsatadi. Ingliz tili darajasi (A1, B1…) — bu alohida.",
  "Изменить имя": "Ismni o'zgartirish", "Как получить XP": "XP qanday olinadi",
  "Карточки: набор от 10 слов": "Kartochkalar: 10 va undan ko'p so'z",
  "Курс по уровням (выучено слов)": "Darajalar bo'yicha kurs (o'rganilgan so'zlar)",
  "Личные рекорды": "Shaxsiy rekordlar", "Максимальный уровень!": "Eng yuqori daraja!", "Медали и титулы": "Medallar va unvonlar",
  "Медаль — за 1, 2 или 3 место в рейтинге недели. Медали остаются навсегда и открывают значки «Соревнование» в профиле.": "Medal — haftalik reytingdagi 1, 2 yoki 3-o'rin uchun. Medallar abadiy qoladi va profildagi «Musobaqa» nishonlarini ochadi.",
  "Места 1–3 в рейтинге недели (медали).": "Haftalik reytingda 1–3-o'rinlar (medallar).",
  "Месяц": "Oy", "Миссии дня": "Kunlik missiyalar", "Мой прогресс": "Mening natijam", "Мой профиль": "Mening profilim", "Моя группа": "Mening guruhim",
  "Над чем поработать": "Nimaga e'tibor berish kerak", "Назад": "Orqaga",
  "Не удалось загрузить профиль. Проверьте интернет и попробуйте ещё раз.": "Profilni yuklab bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.",
  "Недельный рейтинг начинается заново каждый понедельник, но ваш XP не пропадает — он копится в рейтинге «Всё время» и в вашем уровне.": "Haftalik reyting har dushanba yangidan boshlanadi, lekin XP yo'qolmaydi — u «Barcha vaqt» reytingida va darajangizda to'planadi.",
  "Неделя": "Hafta", "Новое достижение!": "Yangi yutuq!", "Новые миссии — каждый день.": "Har kuni yangi missiyalar.",
  "Новый ранг: {t}! Цвет вашего значка изменился.": "Yangi unvon: {t}! Nishoningiz rangi o'zgardi.", "Новый уровень!": "Yangi daraja!",
  "Отлично! Точность везде выше 85%. Попробуйте новый юнит или уровень.": "Ajoyib! Hamma joyda aniqlik 85% dan yuqori. Yangi unit yoki darajani sinab ko'ring.",
  "Пн": "Du", "Вт": "Se", "Ср": "Ch", "Чт": "Pa", "Пт": "Ju", "Сб": "Sh", "Вс": "Ya",
  "Повторите {n} слов, которые учили в прошлые дни": "Oldingi kunlarda o'rgangan {n} ta so'zni takrorlang",
  "Повторить эти слова на карточках": "Bu so'zlarni kartochkalarda takrorlash",
  "Пока нет достижений. Первые — совсем рядом!": "Hozircha yutuqlar yo'q. Birinchilari juda yaqin!",
  "Пока нечего повторять: пройдите тесты слов, и завтра здесь появятся слова для повторения.": "Hozircha takrorlash uchun so'z yo'q: so'z testlarini topshiring, ertaga bu yerda takrorlash uchun so'zlar paydo bo'ladi.",
  "Получено": "Olingan", "Последние 7 дней": "Oxirgi 7 kun", "Последняя активность": "So'nggi faollik", "Постоянство": "Muntazamlik",
  "Прогресс:": "Natija:", "Продолжить": "Davom etish",
  "Пройдите несколько тестов и упражнений — здесь появятся советы.": "Bir nechta test va mashqlarni bajaring — bu yerda maslahatlar paydo bo'ladi.",
  "Рейтинг по XP. XP дают за правильные ответы, выученные слова, миссии дня и достижения. Повторять одно и то же без конца не выгодно — важен прогресс.": "Reyting XP bo'yicha. XP to'g'ri javoblar, o'rganilgan so'zlar, kunlik missiyalar va yutuqlar uchun beriladi. Bir narsani qayta-qayta takrorlash foyda bermaydi — muhimi rivojlanish.",
  "Самая низкая точность: {s} ({p}%). Уделите этому больше времени.": "Eng past aniqlik: {s} ({p}%). Bunga ko'proq vaqt ajrating.",
  "Словарный запас": "So'z boyligi",
  "Слово выучено, когда вы правильно ответили на него в тесте в 3 разных дня без ошибок между ними.": "So'z o'rganilgan hisoblanadi, agar unga testda 3 xil kunda, oradagi xatolarsiz to'g'ri javob bersangiz.",
  "Соревнование": "Musobaqa",
  "Тест по всему юниту (от 20 вопросов) на 80% и выше.": "Butun unit bo'yicha test (kamida 20 ta savol) 80% va undan yuqori.",
  "Тест слов": "So'z testi", "Тест слов без единой ошибки (от 10 вопросов).": "Bitta ham xatosiz so'z testi (kamida 10 ta savol).",
  "Тест слов на 90%+ (от 10 вопросов)": "So'z testi 90%+ (kamida 10 ta savol)", "Тесты слов": "So'z testlari", "Точность": "Aniqlik",
  "Упражнение по грамматике на 70%+": "Grammatika mashqi 70%+",
  "Упражнение по грамматике на 80% и выше (каждое упражнение считается один раз).": "Grammatika mashqi 80% va undan yuqori (har bir mashq bir marta hisoblanadi).",
  "Упражнение по функциям на 70%+": "Funksiyalar mashqi 70%+",
  "Упражнение по функциям на 80% и выше (каждое упражнение считается один раз).": "Funksiyalar mashqi 80% va undan yuqori (har bir mashq bir marta hisoblanadi).",
  "Цель:": "Maqsad:", "Частые ошибки за 30 дней": "30 kundagi ko'p xatolar",
  "Это ваши настоящие знания, а не игровые очки.": "Bu o'yin ochkolari emas, haqiqiy bilimingiz.",
  "бриллиант": "olmos", "ещё {n} XP до уровня {l}": "{l}-darajagacha yana {n} XP", "ещё не начато": "hali boshlanmagan",
  "за всё время": "barcha vaqt", "карт.": "kart.", "лучшая серия, дней": "eng yaxshi seriya, kun", "место за неделю": "haftalik o'rin",
  "минут занятий": "mashg'ulot daqiqasi", "награда": "mukofot", "пока нет XP за этот период": "bu davrda hali XP yo'q", "сегодня": "bugun",
  "серия, дней": "seriya, kun", "слов в процессе": "o'rganilayotgan so'z", "слов выучено": "o'rganilgan so'z", "тестов": "test",
  "тестов без ошибок": "xatosiz test", "тесты слов": "so'z testlari", "точность": "aniqlik", "упражн.": "mashq", "уровень": "daraja",
  "юнитов сдано": "topshirilgan unit", "Уровень": "Daraja"
});
Object.assign(I18N.kaa, {
  "+10 XP — упражнение впервые выполнено на 80%+.": "+10 XP — shınıǵıw birinshi ret 80%+ nátiyje menen orınlansa.",
  "+15 XP — домашнее задание; +10 XP — каждая миссия дня, +15 XP — все три.": "+15 XP — úy tapsırması; +10 XP — hár bir kúnlik missiya, +15 XP — úshewi ushın.",
  "+2 XP — за каждое выученное слово (верно в 3 разных дня).": "+2 XP — hár bir úyrenilgen sóz ushın (3 túrli kúni durıs juwap).",
  "+25 XP — тест по всему юниту на 80%+ (от 20 вопросов).": "+25 XP — pútkil unit boyınsha test 80%+ (keminde 20 soraw).",
  "+5 XP — тест без ошибок (от 10 вопросов).": "+5 XP — qátesiz test (keminde 10 soraw).",
  "1 XP за каждые 10 карточек (до 10 XP в день) и XP за достижения.": "Hár 10 kartochka ushın 1 XP (kúnine 10 XP ǵa shekem) hám jetiskenlikler ushın XP.",
  "1 XP — каждый правильный ответ в тесте слов (один и тот же тест засчитывается до 3 раз в день).": "1 XP — sóz testindegi hár bir durıs juwap (bir test kúnine 3 retke shekem esaplanadı).",
  "1–3 место за неделю — медаль 🥇🥈🥉 и значок в профиле.": "Háptede 1–3-orın — medal 🥇🥈🥉 hám profilde belgi.",
  "2 XP — каждый правильный ответ в упражнении по грамматике или функциям, но только если вы улучшили свой лучший результат.": "2 XP — grammatika yamasa funkciyalar shınıǵıwındaǵı hár bir durıs juwap, biraq tek eń jaqsı nátiyjeńizdi jaqsılasańız.",
  "XP за лучший день": "eń jaqsı kúndegi XP", "XP за неделю": "háptelik XP",
  "Активность за 4 недели": "4 háptelik belsendilik", "Ближайшие цели": "Jaqın maqsetler",
  "Вас пока нет в этом рейтинге — выполните тест или упражнение, чтобы получить XP!": "Siz ele bul reytingte joqsız — XP alıw ushın test yamasa shınıǵıw orınlań!",
  "Ваш английский": "Inglis tilińiz", "Все достижения": "Barlıq jetiskenlikler",
  "Все миссии выполнены! Бонус +{n} XP получен.": "Barlıq missiyalar orınlandı! +{n} XP bonus alındı.",
  "Выполненные домашние задания от учителя.": "Muǵallimniń orınlanǵan úy tapsırmaları.",
  "Выполните все три — получите бонус +{n} XP.": "Úshewin orınlań — +{n} XP bonus alasız.",
  "Дневная цель: {n} правильных ответов": "Kúnlik maqset: {n} durıs juwap",
  "Дней с занятиями за 4 недели:": "4 háptede shuǵıllanǵan kúnler:",
  "Дни подряд, когда вы занимались (лучшая серия).": "Izbe-iz shuǵıllanǵan kúnler (eń jaqsı seriya).",
  "Дни, когда вы выполнили все 3 миссии дня.": "Kúnlik 3 missiyanıń hámmesin orınlaǵan kúnler.",
  "Домашние задания": "Úy tapsırmaları", "Достижения": "Jetiskenlikler",
  "За этот период ещё никто не получил XP. Станьте первым!": "Bul dáwirde ele hesh kim XP almadı. Birinshi bolıń!",
  "Загружаем прогресс…": "Nátiyjeler júklenbekte…", "Загружаем профиль…": "Profil júklenbekte…", "Закрыть": "Jabıw",
  "Игровой уровень": "Oyın dárejesi", "Игровой уровень за XP.": "XP boyınsha oyın dárejesi.",
  "Игровой уровень показывает вашу активность. Уровень английского (A1, B1…) — это отдельно.": "Oyın dárejesi belsendiligińizdi kórsetedi. Inglis tili dárejesi (A1, B1…) — bul bólek.",
  "Изменить имя": "Atın ózgertiw", "Как получить XP": "XP qalay alınadı",
  "Карточки: набор от 10 слов": "Kartochkalar: 10 hám onnan kóp sóz",
  "Курс по уровням (выучено слов)": "Dárejeler boyınsha kurs (úyrenilgen sózler)",
  "Личные рекорды": "Jeke rekordlar", "Максимальный уровень!": "Eń joqarı dáreje!", "Медали и титулы": "Medallar hám ataqlar",
  "Медаль — за 1, 2 или 3 место в рейтинге недели. Медали остаются навсегда и открывают значки «Соревнование» в профиле.": "Medal — hápte reytingindegi 1, 2 yamasa 3-orın ushın. Medallar máńgi qaladı hám profildegi «Jarıs» belgilerin ashadı.",
  "Места 1–3 в рейтинге недели (медали).": "Hápte reytingindegi 1–3-orınlar (medallar).",
  "Месяц": "Ay", "Миссии дня": "Kúnlik missiyalar", "Мой прогресс": "Meniń nátiyjem", "Мой профиль": "Meniń profilim", "Моя группа": "Meniń toparım",
  "Над чем поработать": "Neni jaqsılaw kerek", "Назад": "Artqa",
  "Не удалось загрузить профиль. Проверьте интернет и попробуйте ещё раз.": "Profildi júklew múmkin bolmadı. Internetti tekserip, qaytadan urınıp kóriń.",
  "Недельный рейтинг начинается заново каждый понедельник, но ваш XP не пропадает — он копится в рейтинге «Всё время» и в вашем уровне.": "Hápte reytingi hár dúyshembi jańadan baslanadı, biraq XP joǵalmaydı — ol «Barlıq waqıt» reytinginde hám dárejeńizde jıynaladı.",
  "Неделя": "Hápte", "Новое достижение!": "Jańa jetiskenlik!", "Новые миссии — каждый день.": "Hár kúni jańa missiyalar.",
  "Новый ранг: {t}! Цвет вашего значка изменился.": "Jańa ataq: {t}! Belgińizdiń reńi ózgerdi.", "Новый уровень!": "Jańa dáreje!",
  "Отлично! Точность везде выше 85%. Попробуйте новый юнит или уровень.": "Ájayıp! Hámme jerde anıqlıq 85% tan joqarı. Jańa unit yamasa dárejeni sınap kóriń.",
  "Пн": "Dú", "Вт": "Si", "Ср": "Sá", "Чт": "Pi", "Пт": "Ju", "Сб": "Sh", "Вс": "Ek",
  "Повторите {n} слов, которые учили в прошлые дни": "Aldınǵı kúnleri úyrengen {n} sózdi tákirarlań",
  "Повторить эти слова на карточках": "Bul sózlerdi kartochkalarda tákirarlaw",
  "Пока нет достижений. Первые — совсем рядом!": "Házirshe jetiskenlikler joq. Birinshileri júdá jaqın!",
  "Пока нечего повторять: пройдите тесты слов, и завтра здесь появятся слова для повторения.": "Házirshe tákirarlaytuǵın sóz joq: sóz testlerin tapsırıń, erteń bul jerde tákirarlaw ushın sózler payda boladı.",
  "Получено": "Alındı", "Последние 7 дней": "Sońǵı 7 kún", "Последняя активность": "Sońǵı belsendilik", "Постоянство": "Turaqlılıq",
  "Прогресс:": "Nátiyje:", "Продолжить": "Dawam etiw",
  "Пройдите несколько тестов и упражнений — здесь появятся советы.": "Bir neshe test hám shınıǵıw orınlań — bul jerde másláhátler payda boladı.",
  "Рейтинг по XP. XP дают за правильные ответы, выученные слова, миссии дня и достижения. Повторять одно и то же без конца не выгодно — важен прогресс.": "Reyting XP boyınsha. XP durıs juwaplar, úyrenilgen sózler, kúnlik missiyalar hám jetiskenlikler ushın beriledi. Bir nárseni qayta-qayta tákirarlaw paydasız — rawajlanıw áhmiyetli.",
  "Самая низкая точность: {s} ({p}%). Уделите этому больше времени.": "Eń tómen anıqlıq: {s} ({p}%). Oǵan kóbirek waqıt ajıratıń.",
  "Словарный запас": "Sóz baylıǵı",
  "Слово выучено, когда вы правильно ответили на него в тесте в 3 разных дня без ошибок между ними.": "Sóz úyrenilgen esaplanadı, eger oǵan testte 3 túrli kúni, arasında qátesiz durıs juwap berseńiz.",
  "Соревнование": "Jarıs",
  "Тест по всему юниту (от 20 вопросов) на 80% и выше.": "Pútkil unit boyınsha test (keminde 20 soraw) 80% hám onnan joqarı.",
  "Тест слов": "Sóz testi", "Тест слов без единой ошибки (от 10 вопросов).": "Birde-bir qátesiz sóz testi (keminde 10 soraw).",
  "Тест слов на 90%+ (от 10 вопросов)": "Sóz testi 90%+ (keminde 10 soraw)", "Тесты слов": "Sóz testleri", "Точность": "Anıqlıq",
  "Упражнение по грамматике на 70%+": "Grammatika shınıǵıwı 70%+",
  "Упражнение по грамматике на 80% и выше (каждое упражнение считается один раз).": "Grammatika shınıǵıwı 80% hám onnan joqarı (hár bir shınıǵıw bir ret esaplanadı).",
  "Упражнение по функциям на 70%+": "Funkciyalar shınıǵıwı 70%+",
  "Упражнение по функциям на 80% и выше (каждое упражнение считается один раз).": "Funkciyalar shınıǵıwı 80% hám onnan joqarı (hár bir shınıǵıw bir ret esaplanadı).",
  "Цель:": "Maqset:", "Частые ошибки за 30 дней": "30 kúndegi jiyi qáteler",
  "Это ваши настоящие знания, а не игровые очки.": "Bul oyın ochkoları emes, haqıyqıy bilimińiz.",
  "бриллиант": "almaz", "ещё {n} XP до уровня {l}": "{l}-dárejege shekem jáne {n} XP", "ещё не начато": "ele baslanbaǵan",
  "за всё время": "barlıq waqıt", "карт.": "kart.", "лучшая серия, дней": "eń jaqsı seriya, kún", "место за неделю": "háptelik orın",
  "минут занятий": "shuǵıllanıw minutı", "награда": "sıylıq", "пока нет XP за этот период": "bul dáwirde ele XP joq", "сегодня": "búgin",
  "серия, дней": "seriya, kún", "слов в процессе": "úyrenilip atırǵan sóz", "слов выучено": "úyrenilgen sóz", "тестов": "test",
  "тестов без ошибок": "qátesiz test", "тесты слов": "sóz testleri", "точность": "anıqlıq", "упражн.": "shınıǵıw", "уровень": "dáreje",
  "юнитов сдано": "tapsırılǵan unit", "Уровень": "Dáreje"
});
/* phase 2: review queue + Unit Boss */
Object.assign(I18N.uz, {
  "Повторение слов": "So'zlarni takrorlash", "Пора повторить: {n}": "Takrorlash vaqti keldi: {n}",
  "Всё повторено! Новые слова для повторения появятся завтра.": "Hammasi takrorlandi! Takrorlash uchun yangi so'zlar ertaga paydo bo'ladi.",
  "Повторите {n} слов из очереди повторения": "Takrorlash navbatidan {n} ta so'zni takrorlang",
  "Выберите правильный вариант:": "To'g'ri variantni tanlang:", "Готово": "Tayyor",
  "Боссы юнитов": "Unit bosslari", "Босс юнита": "Unit bossi", "побеждён": "yengildi",
  "Слова и грамматика юнита, 3 жизни. Первая победа над Боссом — +{n} XP.": "Unit so'zlari va grammatikasi, 3 ta jon. Bossni birinchi yengish — +{n} XP.",
  "Сразиться с Боссом юнита": "Unit bossi bilan jang qilish", "Для этого юнита пока мало вопросов.": "Bu unit uchun hozircha savollar kam.",
  "{n} вопросов: слова, грамматика и функции этого юнита.": "{n} ta savol: shu unitning so'zlari, grammatikasi va funksiyalari.",
  "3 жизни. Каждая ошибка отнимает одну, третья ошибка — бой проигран.": "3 ta jon. Har bir xato bittasini oladi, uchinchi xato — jang yutqazildi.",
  "Первая победа: +{n} XP и корона на юните.": "Birinchi g'alaba: +{n} XP va unitda toj.",
  "Вы уже победили этого Босса. Можно сразиться ещё раз — для тренировки.": "Siz bu Bossni allaqachon yenggansiz. Mashq uchun yana jang qilish mumkin.",
  "В бой!": "Jangga!", "Босс побеждён!": "Boss yengildi!", "Босс оказался сильнее": "Boss kuchliroq chiqdi", "Правильных ответов:": "To'g'ri javoblar:",
  "Корона юнита {u} — ваша!": "{u}-unit toji — sizniki!", "Отличная тренировка! XP за этого Босса уже получен.": "Ajoyib mashq! Bu Boss uchun XP allaqachon olingan.",
  "Повторите слова и грамматику юнита и попробуйте снова.": "Unit so'zlari va grammatikasini takrorlang va yana urinib ko'ring.",
  "Грамматика с ошибками": "Xato qilingan grammatika", "Сразиться ещё раз": "Yana jang qilish", "Жизни:": "Jonlar:", "Сдаться": "Taslim bo'lish",
  "Здоровье Босса": "Boss sog'lig'i", "Слово": "So'z", "Ошибка! Осталось жизней: {n}": "Xato! Qolgan jonlar: {n}", "Жизни закончились!": "Jonlar tugadi!",
  "Победа над Боссом юнита (каждый юнит считается один раз).": "Unit bossini yengish (har bir unit bir marta hisoblanadi).",
  "+50 XP — первая победа над Боссом юнита (не больше 2 ошибок).": "+50 XP — unit bossini birinchi yengish (ko'pi bilan 2 ta xato)."
});
Object.assign(I18N.kaa, {
  "Повторение слов": "Sózlerdi tákirarlaw", "Пора повторить: {n}": "Tákirarlaw waqtı keldi: {n}",
  "Всё повторено! Новые слова для повторения появятся завтра.": "Hámmesi tákirarlandı! Tákirarlaw ushın jańa sózler erteń payda boladı.",
  "Повторите {n} слов из очереди повторения": "Tákirarlaw gezeginen {n} sózdi tákirarlań",
  "Выберите правильный вариант:": "Durıs variantın saylań:", "Готово": "Tayın",
  "Боссы юнитов": "Unit bossları", "Босс юнита": "Unit bossı", "побеждён": "jeńildi",
  "Слова и грамматика юнита, 3 жизни. Первая победа над Боссом — +{n} XP.": "Unit sózleri hám grammatikası, 3 jan. Bosstı birinshi jeńiw — +{n} XP.",
  "Сразиться с Боссом юнита": "Unit bossı menen gúresiw", "Для этого юнита пока мало вопросов.": "Bul unit ushın házirshe sorawlar az.",
  "{n} вопросов: слова, грамматика и функции этого юнита.": "{n} soraw: usı unittiń sózleri, grammatikası hám funkciyaları.",
  "3 жизни. Каждая ошибка отнимает одну, третья ошибка — бой проигран.": "3 jan. Hár bir qáte birewin aladı, úshinshi qáte — gúreste utılasız.",
  "Первая победа: +{n} XP и корона на юните.": "Birinshi jeńis: +{n} XP hám unitte taj.",
  "Вы уже победили этого Босса. Можно сразиться ещё раз — для тренировки.": "Siz bul Bosstı aldın jeńgensiz. Shınıǵıw ushın jáne gúresiwge boladı.",
  "В бой!": "Gúreske!", "Босс побеждён!": "Boss jeńildi!", "Босс оказался сильнее": "Boss kúshlirek shıqtı", "Правильных ответов:": "Durıs juwaplar:",
  "Корона юнита {u} — ваша!": "{u}-unit tajı — sizdiki!", "Отличная тренировка! XP за этого Босса уже получен.": "Ájayıp shınıǵıw! Bul Boss ushın XP aldın alınǵan.",
  "Повторите слова и грамматику юнита и попробуйте снова.": "Unit sózleri hám grammatikasın tákirarlap, qaytadan urınıp kóriń.",
  "Грамматика с ошибками": "Qáte islengen grammatika", "Сразиться ещё раз": "Jáne gúresiw", "Жизни:": "Janlar:", "Сдаться": "Berilip qalıw",
  "Здоровье Босса": "Bosstıń densawlıǵı", "Слово": "Sóz", "Ошибка! Осталось жизней: {n}": "Qáte! Qalǵan janlar: {n}", "Жизни закончились!": "Janlar tawsıldı!",
  "Победа над Боссом юнита (каждый юнит считается один раз).": "Unit bossın jeńiw (hár bir unit bir ret esaplanadı).",
  "+50 XP — первая победа над Боссом юнита (не больше 2 ошибок).": "+50 XP — unit bossın birinshi jeńiw (eń kóbi 2 qáte)."
});
/* Skills words (Develop lessons + Workbook) */
Object.assign(I18N.uz, {
  "Источник слов": "So'zlar manbasi", "Все слова": "Barcha so'zlar", "Источник слова": "So'z manbasi"
});
Object.assign(I18N.kaa, {
  "Источник слов": "Sózler deregi", "Все слова": "Barlıq sózler", "Источник слова": "Sóz deregi"
});
/* Vocabulary Zone */
Object.assign(I18N.uz, {
  "Практика": "Amaliyot", "Практика слов": "So'z amaliyoti", "Новые": "Yangi", "Изучаю": "O'rganilmoqda", "На повтор": "Takrorlash kerak", "Знакомые": "Tanish", "Освоено": "O'zlashtirildi",
  "Подсказка": "Ishora", "Не знаю": "Bilmayman", "Дальше": "Keyingisi", "Ваш ответ": "Javobingiz", "Задание": "Topshiriq", "с": "s",
  "Верно, но с подсказками — это слово повторим ещё.": "To'g'ri, lekin ishora bilan — bu so'zni yana takrorlaymiz.",
  "Почти! В этом предложении нужна форма:": "Deyarli! Bu gapda shu shakl kerak:", "Почти! Проверьте написание:": "Deyarli! Yozilishini tekshiring:",
  "Найдите пары: слово и перевод": "Juftlarni toping: so'z va tarjima", "Готово! Ошибок: ": "Tayyor! Xatolar: ", "Все пары без ошибок!": "Barcha juftlar xatosiz!",
  "Новое слово": "Yangi so'z", "Понятно, проверить себя": "Tushunarli, o'zimni tekshiraman",
  "Выберите перевод:": "Tarjimani tanlang:", "Выберите значение слова:": "So'zning ma'nosini tanlang:", "Какое слово подходит к определению?": "Qaysi so'z ta'rifga mos keladi?",
  "Какое слово пропущено?": "Qaysi so'z tushib qolgan?", "Какой глагол образует устойчивое сочетание?": "Qaysi fe'l barqaror birikma hosil qiladi?",
  "Соберите слово из букв:": "Harflardan so'z tuzing:", "букв": "harf", "Напишите слово по определению:": "Ta'rif bo'yicha so'zni yozing:",
  "Нажмите, чтобы послушать ещё раз": "Yana tinglash uchun bosing", "Послушайте и напишите слово:": "Tinglang va so'zni yozing:", "Что вы услышали?": "Nimani eshitdingiz?",
  "Впишите слово в нужной форме:": "So'zni kerakli shaklda yozing:",
  "Угадай слово": "So'zni top", "Определение → слово: выбрать или написать": "Ta'rif → so'z: tanlash yoki yozish", "Слова в контексте": "Kontekstdagi so'zlar",
  "Предложения и устойчивые сочетания": "Gaplar va barqaror birikmalar", "Головоломки": "Boshqotirmalar", "Собрать слово из букв и найти пары": "Harflardan so'z tuzish va juftlarni topish",
  "Слушай и пиши": "Tingla va yoz", "Услышать слово и написать его": "So'zni eshitib, uni yozish", "Все уровни": "Barcha darajalar",
  "Умное повторение": "Aqlli takrorlash", "Каждое слово — в новом формате.": "Har bir so'z — yangi formatda.",
  "Сейчас повторять нечего. Учите новые слова — они вернутся сюда, когда придёт время.": "Hozir takrorlaydigan so'z yo'q. Yangi so'zlarni o'rganing — vaqti kelganda ular shu yerga qaytadi.",
  "Учить этот набор": "Shu to'plamni o'rganish", "«Освоено» — слово верно вспомнили в 4 разных дня подряд и хотя бы раз написали сами.": "«O'zlashtirildi» — so'z ketma-ket 4 xil kunda to'g'ri eslandi va kamida bir marta o'zingiz yozdingiz.",
  "мало слов в наборе": "to'plamda so'z kam", "Скоростной раунд": "Tezkor raund", "Рекорд:": "Rekord:", "XP за практику сегодня:": "Bugun amaliyotdan XP:",
  "Новый рекорд!": "Yangi rekord!", "Время вышло!": "Vaqt tugadi!", "Правильно: {a} из {b}": "To'g'ri: {b} tadan {a} ta", "Ещё раунд": "Yana bir raund", "К практике": "Amaliyotga",
  "Ваши слова": "Sizning so'zlaringiz", "Повторить ошибки": "Xatolarni takrorlash", "Сейчас повторять нечего.": "Hozir takrorlaydigan so'z yo'q.",
  "В этом наборе мало подходящих слов. Выберите другой уровень или юнит.": "Bu to'plamda mos so'zlar kam. Boshqa daraja yoki unitni tanlang.",
  "Практика слов: 1 XP за слово, 2 XP — если вы написали или собрали его сами (каждое слово — раз в день, до 60 XP в день); +10 XP за умное повторение от 10 слов; +3 XP за каждое освоенное слово.":
    "So'z amaliyoti: har bir so'z uchun 1 XP, o'zingiz yozgan yoki tuzgan bo'lsangiz 2 XP (har bir so'z kuniga bir marta, kuniga 60 XP gacha); kamida 10 ta so'zli aqlli takrorlash uchun +10 XP; har bir o'zlashtirilgan so'z uchun +3 XP.",
  "Слово освоено в Практике: верно в 4 разных дня подряд без ошибок и хотя бы раз написано или собрано самостоятельно.":
    "So'z Amaliyotda o'zlashtirildi: ketma-ket 4 xil kunda xatosiz to'g'ri javob berildi va kamida bir marta mustaqil yozildi yoki tuzildi.",
  "Оформление": "Bezak", "Режим": "Rejim", "Тема": "Mavzu", "Как в Telegram": "Telegramdagidek", "Как в системе": "Tizimdagidek",
  "Светлая": "Yorug'", "Тёмная": "Qorong'i", "Вернуть стандартное оформление": "Standart bezakka qaytish", "Применить": "Qo'llash", "Изменить": "O'zgartirish",
  "как в Telegram": "Telegramdagidek", "как в системе": "tizimdagidek", "светлая": "yorug'", "тёмная": "qorong'i",
  "Оформление сохранено": "Bezak saqlandi", "Цвета и режим берутся из Telegram.": "Ranglar va rejim Telegramdan olinadi.",
  "Нажмите на тему, чтобы примерить её. Сохраняется кнопкой «Применить».": "Mavzuni sinab ko'rish uchun ustiga bosing. «Qo'llash» tugmasi bilan saqlanadi.",
  "Выбор сохранится на всех ваших устройствах с Telegram.": "Tanlov Telegram o'rnatilgan barcha qurilmalaringizda saqlanadi."
});
Object.assign(I18N.kaa, {
  "Оформление": "Bezew", "Режим": "Rejim", "Тема": "Tema", "Как в Telegram": "Telegramdaǵıday", "Как в системе": "Sistemadaǵıday",
  "Светлая": "Jaqtı", "Тёмная": "Qarańǵı", "Вернуть стандартное оформление": "Standart bezewge qaytıw", "Применить": "Qollanıw", "Изменить": "Ózgertiw",
  "как в Telegram": "Telegramdaǵıday", "как в системе": "sistemadaǵıday", "светлая": "jaqtı", "тёмная": "qarańǵı",
  "Оформление сохранено": "Bezew saqlandı", "Цвета и режим берутся из Telegram.": "Reńler hám rejim Telegramnan alınadı.",
  "Нажмите на тему, чтобы примерить её. Сохраняется кнопкой «Применить».": "Temanı kórip shıǵıw ushın onı basıń. «Qollanıw» túymesi menen saqlanadı.",
  "Выбор сохранится на всех ваших устройствах с Telegram.": "Tańlaw Telegram ornatılǵan barlıq qurılmalarıńızda saqlanadı."
});
Object.assign(I18N.kaa, {
  "Практика": "Ámeliyat", "Практика слов": "Sóz ámeliyatı", "Новые": "Jańa", "Изучаю": "Úyrenilmekte", "На повтор": "Tákirarlaw kerek", "Знакомые": "Tanıs", "Освоено": "Ózlestirildi",
  "Подсказка": "Járdem", "Не знаю": "Bilmeymen", "Дальше": "Keyingisi", "Ваш ответ": "Juwabıńız", "Задание": "Tapsırma", "с": "s",
  "Верно, но с подсказками — это слово повторим ещё.": "Durıs, biraq járdem menen — bul sózdi jáne tákirarlaymız.",
  "Почти! В этом предложении нужна форма:": "Derlik! Bul gápte usı forma kerek:", "Почти! Проверьте написание:": "Derlik! Jazılıwın tekseriń:",
  "Найдите пары: слово и перевод": "Juplıqlardı tabıń: sóz hám awdarma", "Готово! Ошибок: ": "Tayın! Qáteler: ", "Все пары без ошибок!": "Barlıq juplıqlar qátesiz!",
  "Новое слово": "Jańa sóz", "Понятно, проверить себя": "Túsinikli, ózimdi tekseremen",
  "Выберите перевод:": "Awdarmanı tańlań:", "Выберите значение слова:": "Sózdiń mánisin tańlań:", "Какое слово подходит к определению?": "Qaysı sóz táripke sáykes keledi?",
  "Какое слово пропущено?": "Qaysı sóz túsip qalǵan?", "Какой глагол образует устойчивое сочетание?": "Qaysı feyil turaqlı dizbek dúzedi?",
  "Соберите слово из букв:": "Háriplerden sóz dúziń:", "букв": "hárip", "Напишите слово по определению:": "Tárip boyınsha sózdi jazıń:",
  "Нажмите, чтобы послушать ещё раз": "Jáne tıńlaw ushın basıń", "Послушайте и напишите слово:": "Tıńlań hám sózdi jazıń:", "Что вы услышали?": "Ne esittińiz?",
  "Впишите слово в нужной форме:": "Sózdi kerekli formada jazıń:",
  "Угадай слово": "Sózdi tap", "Определение → слово: выбрать или написать": "Tárip → sóz: tańlaw yamasa jazıw", "Слова в контексте": "Kontekstegi sózler",
  "Предложения и устойчивые сочетания": "Gápler hám turaqlı dizbekler", "Головоломки": "Bas qatırmalar", "Собрать слово из букв и найти пары": "Háriplerden sóz dúziw hám juplıqlardı tabıw",
  "Слушай и пиши": "Tıńla hám jaz", "Услышать слово и написать его": "Sózdi esitip, onı jazıw", "Все уровни": "Barlıq dárejeler",
  "Умное повторение": "Aqıllı tákirarlaw", "Каждое слово — в новом формате.": "Hár bir sóz — jańa formatta.",
  "Сейчас повторять нечего. Учите новые слова — они вернутся сюда, когда придёт время.": "Házir tákirarlaytuǵın sóz joq. Jańa sózlerdi úyreniń — waqtı kelgende olar usı jerge qaytadı.",
  "Учить этот набор": "Usı toplamdı úyreniw", "«Освоено» — слово верно вспомнили в 4 разных дня подряд и хотя бы раз написали сами.": "«Ózlestirildi» — sóz izbe-iz 4 túrli kúni durıs eske túsirildi hám keminde bir ret ózińiz jazdıńız.",
  "мало слов в наборе": "toplamda sóz az", "Скоростной раунд": "Tezlik raundı", "Рекорд:": "Rekord:", "XP за практику сегодня:": "Búgin ámeliyattan XP:",
  "Новый рекорд!": "Jańa rekord!", "Время вышло!": "Waqıt tawsıldı!", "Правильно: {a} из {b}": "Durıs: {b} dan {a}", "Ещё раунд": "Jáne bir raund", "К практике": "Ámeliyatqa",
  "Ваши слова": "Sizdiń sózlerińiz", "Повторить ошибки": "Qátelerdi tákirarlaw", "Сейчас повторять нечего.": "Házir tákirarlaytuǵın sóz joq.",
  "В этом наборе мало подходящих слов. Выберите другой уровень или юнит.": "Bul toplamda sáykes sózler az. Basqa dáreje yamasa unitti tańlań.",
  "Практика слов: 1 XP за слово, 2 XP — если вы написали или собрали его сами (каждое слово — раз в день, до 60 XP в день); +10 XP за умное повторение от 10 слов; +3 XP за каждое освоенное слово.":
    "Sóz ámeliyatı: hár bir sóz ushın 1 XP, ózińiz jazsańız yamasa dúzseńiz 2 XP (hár bir sóz kúnine bir ret, kúnine 60 XP ǵa shekem); keminde 10 sózli aqıllı tákirarlaw ushın +10 XP; hár bir ózlestirilgen sóz ushın +3 XP.",
  "Слово освоено в Практике: верно в 4 разных дня подряд без ошибок и хотя бы раз написано или собрано самостоятельно.":
    "Sóz Ámeliyatta ózlestirildi: izbe-iz 4 túrli kúni qátesiz durıs juwap berildi hám keminde bir ret óz betinshe jazıldı yamasa dúzildi."
});
/* Grammar Zone */
Object.assign(I18N.uz, {
  "10 вопросов с подсказками": "Ishorali 10 ta savol", "12 вопросов без подсказок": "Ishorasiz 12 ta savol", "Ваши ответы": "Javoblaringiz",
  "Вопросы": "So'roq gaplar", "Впишите пропущенные слова.": "Tushib qolgan so'zlarni yozing.", "Времена глаголов": "Fe'l zamonlari",
  "Все темы уровня на ★★": "Darajaning barcha mavzulari ★★ da", "Вы отметили:": "Siz belgiladingiz:", "Глагол be и there is": "be fe'li va there is",
  "Глагольные конструкции": "Fe'l qurilmalari", "Для этой темы пока нет вопросов.": "Bu mavzu uchun hozircha savollar yo'q.", "Закончить проверку": "Tekshiruvni yakunlash",
  "Звёзды:": "Yulduzlar:", "Исправлено ошибок:": "Tuzatilgan xatolar:", "К теме": "Mavzuga", "Какое предложение правильное?": "Qaysi gap to'g'ri?",
  "Исправленные ошибки по грамматике: вопрос, в котором вы ошиблись, решён верно в 2 разных дня позже.": "Tuzatilgan grammatik xatolar: xato qilingan savol keyinroq 2 xil kunda to'g'ri yechilgan.",
  "Лучший результат:": "Eng yaxshi natija:", "Меньше 70% верных ответов. Повторите правило и потренируйтесь.": "To'g'ri javoblar 70% dan kam. Qoidani takrorlang va mashq qiling.",
  "Модальные глаголы": "Modal fe'llar", "Мои ошибки": "Xatolarim", "Найдите ошибку: нажмите на неправильное слово.": "Xatoni toping: noto'g'ri so'zni bosing.",
  "Начать практику": "Amaliyotni boshlash", "Неверно.": "Noto'g'ri.", "Нет ответа": "Javob yo'q", "Новая звезда!": "Yangi yulduz!", "Освоено тем:": "O'zlashtirilgan mavzular:",
  "Ошибки вернутся для повторения завтра.": "Xatolar ertaga takrorlash uchun qaytadi.", "Ошибки по этой теме ждут повторения: {n}": "Bu mavzu bo'yicha takrorlanadigan xatolar: {n}",
  "Ошибок пока нет. Так держать!": "Hozircha xato yo'q. Shunday davom eting!", "Ошибок: {n}. Они вернутся завтра.": "Xatolar: {n}. Ular ertaga qaytadi.",
  "Пассив и косвенная речь": "Majhul nisbat va o'zlashtirma gap", "По разделам": "Bo'limlar bo'yicha", "По учебнику": "Darslik bo'yicha", "Повторение юнита": "Unitni takrorlash",
  "Подсказка — в скобках.": "Ishora — qavs ichida.", "Поиск темы": "Mavzu qidirish", "Попробуйте другое слово.": "Boshqa so'zni sinab ko'ring.",
  "Попробуйте получить ★★★ — проверку без ошибок.": "★★★ olishga harakat qiling — xatosiz tekshiruv.", "Порядок тем": "Mavzular tartibi",
  "Правило → практика → проверка. Ваши ошибки вернутся для повторения.": "Qoida → amaliyot → tekshiruv. Xatolaringiz takrorlash uchun qaytadi.",
  "Правильно:": "To'g'risi:", "Практика грамматики": "Grammatika amaliyoti", "Прилагательные и наречия": "Sifatlar va ravishlar", "Проверка": "Tekshiruv",
  "Пропуск": "Bo'sh joy", "Прочитайте ниже": "Quyida o'qing", "Слабые темы": "Zaif mavzular", "Сложность": "Qiyinlik", "Сложные предложения": "Qo'shma gaplar",
  "Составьте предложение из слов.": "So'zlardan gap tuzing.", "Существительные и местоимения": "Otlar va olmoshlar",
  "Темы грамматики на ★★★: проверка без единой ошибки.": "★★★ dagi grammatika mavzulari: birorta ham xatosiz tekshiruv.",
  "Конспект и упражнения (PDF в Telegram)": "Konspekt va mashqlar (PDF Telegramga)", "Конспект и упражнения (PDF)": "Konspekt va mashqlar (PDF)", "Отправляем конспект…": "Konspekt yuborilmoqda…",
  "Бот отправил конспект вам в чат.": "Bot konspektni sizga chatda yubordi.",
  "Бот не может вам написать. Откройте чат с ботом, нажмите «Start» и попробуйте снова.": "Bot sizga yoza olmaydi. Bot bilan chatni ochib, «Start» tugmasini bosing va qayta urinib ko'ring.",
  "Не удалось отправить конспект. Проверьте интернет и попробуйте ещё раз.": "Konspektni yuborib bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.",
  "Упражнения из учебника": "Darslikdagi mashqlar","Условные предложения": "Shart gaplar", "на повтор": "takrorlash", "пройдено": "bajarildi", "убрать": "olib tashlash",
  "★★ — проверка на 80%+, ★★★ — проверка без ошибок.": "★★ — tekshiruv 80%+, ★★★ — xatosiz tekshiruv."
});
Object.assign(I18N.kaa, {
  "10 вопросов с подсказками": "Járdem menen 10 soraw", "12 вопросов без подсказок": "Járdemsiz 12 soraw", "Ваши ответы": "Juwaplarıńız",
  "Вопросы": "Soraw gápler", "Впишите пропущенные слова.": "Túsip qalǵan sózlerdi jazıń.", "Времена глаголов": "Feyil máhálleri",
  "Все темы уровня на ★★": "Dárejeniń barlıq temaları ★★ da", "Вы отметили:": "Siz belgiledińiz:", "Глагол be и there is": "be feyili hám there is",
  "Глагольные конструкции": "Feyil qurılmaları", "Для этой темы пока нет вопросов.": "Bul tema ushın házirshe sorawlar joq.", "Закончить проверку": "Tekseriwdi juwmaqlaw",
  "Звёзды:": "Juldızlar:", "Исправлено ошибок:": "Dúzetilgen qátelikler:", "К теме": "Temaǵa", "Какое предложение правильное?": "Qaysı gáp durıs?",
  "Исправленные ошибки по грамматике: вопрос, в котором вы ошиблись, решён верно в 2 разных дня позже.": "Dúzetilgen grammatikalıq qátelikler: qátelesken soraw keyinirek 2 túrli kúnde durıs sheshilgen.",
  "Лучший результат:": "Eń jaqsı nátiyje:", "Меньше 70% верных ответов. Повторите правило и потренируйтесь.": "Durıs juwaplar 70% tan kem. Qaǵıydanı tákirarlań hám shınıǵıń.",
  "Модальные глаголы": "Modal feyiller", "Мои ошибки": "Qáteliklerim", "Найдите ошибку: нажмите на неправильное слово.": "Qátelikti tabıń: nadurıs sózdi basıń.",
  "Начать практику": "Ámeliyattı baslaw", "Неверно.": "Nadurıs.", "Нет ответа": "Juwap joq", "Новая звезда!": "Jańa juldız!", "Освоено тем:": "Meńgerilgen temalar:",
  "Ошибки вернутся для повторения завтра.": "Qátelikler erteń tákirarlaw ushın qaytadı.", "Ошибки по этой теме ждут повторения: {n}": "Bul tema boyınsha tákirarlanatuǵın qátelikler: {n}",
  "Ошибок пока нет. Так держать!": "Házirshe qátelik joq. Usılay dawam etiń!", "Ошибок: {n}. Они вернутся завтра.": "Qátelikler: {n}. Olar erteń qaytadı.",
  "Пассив и косвенная речь": "Passiv hám janapay gáp", "По разделам": "Bólimler boyınsha", "По учебнику": "Sabaqlıq boyınsha", "Повторение юнита": "Unitti tákirarlaw",
  "Подсказка — в скобках.": "Járdem — qawsırmada.", "Поиск темы": "Tema izlew", "Попробуйте другое слово.": "Basqa sózdi sınap kóriń.",
  "Попробуйте получить ★★★ — проверку без ошибок.": "★★★ alıwǵa háreket etiń — qáteliksiz tekseriw.", "Порядок тем": "Temalar tártibi",
  "Правило → практика → проверка. Ваши ошибки вернутся для повторения.": "Qaǵıyda → ámeliyat → tekseriw. Qáteliklerińiz tákirarlaw ushın qaytadı.",
  "Правильно:": "Durısı:", "Практика грамматики": "Grammatika ámeliyatı", "Прилагательные и наречия": "Kelbetlikler hám ráwishler", "Проверка": "Tekseriw",
  "Пропуск": "Bos orın", "Прочитайте ниже": "Tómende oqıń", "Слабые темы": "Ázzi temalar", "Сложность": "Qıyınlıq", "Сложные предложения": "Qospa gápler",
  "Составьте предложение из слов.": "Sózlerden gáp dúziń.", "Существительные и местоимения": "Atlıqlar hám almasıqlar",
  "Темы грамматики на ★★★: проверка без единой ошибки.": "★★★ daǵı grammatika temaları: birde-bir qáteliksiz tekseriw.",
  "Конспект и упражнения (PDF в Telegram)": "Konspekt hám shınıǵıwlar (PDF Telegramǵa)", "Конспект и упражнения (PDF)": "Konspekt hám shınıǵıwlar (PDF)", "Отправляем конспект…": "Konspekt jiberilmekte…",
  "Бот отправил конспект вам в чат.": "Bot konspektti sizge chatta jiberdi.",
  "Бот не может вам написать. Откройте чат с ботом, нажмите «Start» и попробуйте снова.": "Bot sizge jaza almaydı. Bot penen chattı ashıp, «Start» túymesin basıń hám qaytadan urınıp kóriń.",
  "Не удалось отправить конспект. Проверьте интернет и попробуйте ещё раз.": "Konspektti jiberiw múmkin bolmadı. Internetti tekserip, qaytadan urınıp kóriń.",
  "Упражнения из учебника": "Sabaqlıqtaǵı shınıǵıwlar","Условные предложения": "Shárt gápler", "на повтор": "tákirarlaw", "пройдено": "orınlandı", "убрать": "alıp taslaw",
  "★★ — проверка на 80%+, ★★★ — проверка без ошибок.": "★★ — tekseriw 80%+, ★★★ — qáteliksiz tekseriw."
});
/* Road map, lesson pages, New Year challenge */
Object.assign(I18N.uz, {
  "Дорога": "Yo'l", "Домашнее задание": "Uy vazifasi", "Срок прошёл:": "Muddat o'tdi:", "Задание до {d}": "Topshiriq muddati: {d}", "Ещё заданий: {n}": "Yana topshiriqlar: {n}",
  "Заданий пока нет. Когда учитель задаст домашнее задание, оно появится вверху этой страницы.": "Hozircha topshiriq yo'q. O'qituvchi uy vazifasi berganda, u shu sahifaning yuqorisida paydo bo'ladi.",
  "Выполненные задания": "Bajarilgan topshiriqlar", "Правило, практика и проверка": "Qoida, amaliyot va tekshiruv", "Полезные фразы и упражнения": "Foydali iboralar va mashqlar", "К уроку {l}": "{l} darsiga", "К дороге": "Yo'lga",
  "По какому учебнику вы занимаетесь?": "Qaysi darslik bo'yicha o'qiyapsiz?",
  "Дорога и практика откроются на этом уровне. Его можно поменять в любой момент.": "Yo'l va amaliyot shu darajada ochiladi. Uni istalgan vaqtda o'zgartirish mumkin.", "Все уровни сразу": "Barcha darajalar birga",
  "Уроков пройдено: {a} из {b}": "O'tilgan darslar: {a} / {b}", "Выбрать другой уровень": "Boshqa darajani tanlash", "Выбрать другой юнит": "Boshqa unitni tanlash", "Предыдущий юнит": "Oldingi unit", "Следующий юнит": "Keyingi unit", "К уроку группы: {l}": "Guruh darsiga: {l}",
  "Вернуться в Unit {n}": "Unit {n} ga qaytish", "Урок": "Dars", "Сегодня в классе": "Bugun darsda", "Продолжите здесь": "Shu yerdan davom eting", "Начните здесь": "Shu yerdan boshlang", "Побеждён": "Yengilgan",
  "+{n} XP за победу": "G'alaba uchun +{n} XP", "Дальше: Unit {n}": "Keyingisi: Unit {n}", "Выберите уровень и юнит": "Daraja va unitni tanlang", "звезда": "yulduz", "звезды": "yulduz", "звёзд": "yulduz", "упражнения": "mashqlar",
  "Поделиться уроком": "Darsni ulashish", "Осталось: {x}": "Qoldi: {x}", "Урок пройден!": "Dars o'tildi!", "Пройдено {a} из {b}": "O'tildi: {a} / {b}", "Бот пришлёт файл вам в чат": "Bot faylni sizga chatda yuboradi",
  "Откроется в новой вкладке": "Yangi oynada ochiladi", "Учить": "O'rganish", "Учить {n}": "{n} o'rganish", "Открыть грамматику": "Grammatikani ochish", "Пройти проверку по грамматике": "Grammatika tekshiruvidan o'tish",
  "Начать упражнения": "Mashqlarni boshlash", "Следующий урок: {l}": "Keyingi dars: {l}", "Ссылка на урок скопирована.": "Dars havolasi nusxalandi.",
  "Нажмите «Назад» ещё раз, чтобы закончить упражнение.": "Mashqni tugatish uchun «Orqaga»ni yana bosing.", "Оформление и язык": "Bezak va til", "Язык приложения": "Ilova tili", "Новогодний марафон": "Yangi yil marafoni",
  "Праздничные значки": "Bayram nishonlari", "С {a} по {b}: занимайтесь в любые {n} дней и получите значок.": "{a} – {b}: istalgan {n} kun shug'ullaning va nishon oling.",
  "Занимайтесь в любые {n} дней. Осталось дней: {d}": "Istalgan {n} kun shug'ullaning. Qolgan kunlar: {d}", "Готово! Значок уже в вашем профиле.": "Tayyor! Nishon profilingizda.",
  "Занимайтесь в любые 5 дней новогоднего марафона. Потом этот значок получить нельзя.": "Yangi yil marafoni davomida istalgan 5 kun shug'ullaning. Keyin bu nishonni olib bo'lmaydi.",
  "{n} правильных ответов за день": "Bir kunda {n} ta to'g'ri javob", "Слова из навыков": "Ko'nikma so'zlari"
});
Object.assign(I18N.kaa, {
  "Дорога": "Jol", "Домашнее задание": "Úy tapsırması", "Срок прошёл:": "Múddet ótti:", "Задание до {d}": "Tapsırma múddeti: {d}", "Ещё заданий: {n}": "Jáne tapsırmalar: {n}",
  "Заданий пока нет. Когда учитель задаст домашнее задание, оно появится вверху этой страницы.": "Házirshe tapsırma joq. Muǵallim úy tapsırmasın bergende, ol usı bettiń joqarısında payda boladı.",
  "Выполненные задания": "Orınlanǵan tapsırmalar", "Правило, практика и проверка": "Qaǵıyda, ámeliyat hám tekseriw", "Полезные фразы и упражнения": "Paydalı sóz dizbekleri hám shınıǵıwlar", "К уроку {l}": "{l} sabaǵına",
  "К дороге": "Jolǵa", "По какому учебнику вы занимаетесь?": "Qaysı sabaqlıq boyınsha oqıp atırsız?",
  "Дорога и практика откроются на этом уровне. Его можно поменять в любой момент.": "Jol hám ámeliyat usı dárejede ashıladı. Onı qálegen waqıtta ózgertiwge boladı.", "Все уровни сразу": "Barlıq dárejeler birge",
  "Уроков пройдено: {a} из {b}": "Ótilgen sabaqlar: {a} / {b}", "Выбрать другой уровень": "Basqa dárejeni tańlaw", "Выбрать другой юнит": "Basqa unitti tańlaw", "Предыдущий юнит": "Aldınǵı unit", "Следующий юнит": "Keyingi unit", "К уроку группы: {l}": "Topar sabaǵına: {l}",
  "Вернуться в Unit {n}": "Qaytıw: Unit {n}", "Урок": "Sabaq", "Сегодня в классе": "Búgin sabaqta", "Продолжите здесь": "Usı jerden dawam etiń", "Начните здесь": "Usı jerden baslań", "Побеждён": "Jeńilgen",
  "+{n} XP за победу": "Jeńis ushın +{n} XP", "Дальше: Unit {n}": "Keyingisi: Unit {n}", "Выберите уровень и юнит": "Dáreje hám unitti tańlań", "звезда": "juldız", "звезды": "juldız", "звёзд": "juldız", "упражнения": "shınıǵıwlar",
  "Поделиться уроком": "Sabaqtı bólisiw", "Осталось: {x}": "Qaldı: {x}", "Урок пройден!": "Sabaq ótildi!", "Пройдено {a} из {b}": "Ótildi: {a} / {b}", "Бот пришлёт файл вам в чат": "Bot fayldı sizge chatta jiberedi",
  "Откроется в новой вкладке": "Jańa aynada ashıladı", "Учить": "Úyreniw", "Учить {n}": "{n} úyreniw", "Открыть грамматику": "Grammatikanı ashıw", "Пройти проверку по грамматике": "Grammatika tekseriwinen ótiw",
  "Начать упражнения": "Shınıǵıwlardı baslaw", "Следующий урок: {l}": "Keyingi sabaq: {l}", "Ссылка на урок скопирована.": "Sabaq siltemesi kóshirildi.",
  "Нажмите «Назад» ещё раз, чтобы закончить упражнение.": "Shınıǵıwdı tamamlaw ushın «Artqa»nı jáne basıń.", "Оформление и язык": "Bezew hám til", "Язык приложения": "Qosımsha tili", "Новогодний марафон": "Jańa jıl marafonı",
  "Праздничные значки": "Bayram belgileri", "С {a} по {b}: занимайтесь в любые {n} дней и получите значок.": "{a} – {b}: qálegen {n} kún shuǵıllanıń hám belgi alıń.",
  "Занимайтесь в любые {n} дней. Осталось дней: {d}": "Qálegen {n} kún shuǵıllanıń. Qalǵan kúnler: {d}", "Готово! Значок уже в вашем профиле.": "Tayın! Belgi profilińizde.",
  "Занимайтесь в любые 5 дней новогоднего марафона. Потом этот значок получить нельзя.": "Jańa jıl marafonı dawamında qálegen 5 kún shuǵıllanıń. Keyin bul belgini alıp bolmaydı.",
  "{n} правильных ответов за день": "Bir kúnde {n} durıs juwap", "Слова из навыков": "Kónlikpe sózleri"
});
/* unit stories */
Object.assign(I18N.uz, {
  "Грамматика и полезные фразы": "Grammatika va foydali iboralar",
  "Набор слов": "So'zlar to'plami", "Загружаем слова…": "So'zlar yuklanmoqda…", "Не удалось загрузить слова. Проверьте интернет и попробуйте ещё раз.": "So'zlarni yuklab bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.", "Читать": "O'qish", "История": "Hikoya", "Читать историю юнита": "Unit hikoyasini o'qish", "Следующая история: Unit {n}": "Keyingi hikoya: Unit {n}",
  "Истории по юнитам: сначала слова уроков A, B и C, потом чтение.": "Unitlar bo'yicha hikoyalar: avval A, B va C darslarining so'zlari, keyin o'qish.",
  "Следующая для вас": "Siz uchun keyingisi", "Статьи о науке. Новые слова из них вернутся в умном повторении.": "Fan haqida maqolalar. Ulardagi yangi so'zlar aqlli takrorlashda qaytadi.", "{m} мин · {n} новых слов": "{m} daqiqa · {n} ta yangi so'z",
  "Следующая статья": "Keyingi maqola", "Загружаем статью…": "Maqola yuklanmoqda…", "Не удалось открыть статью. Проверьте интернет и попробуйте ещё раз.": "Maqolani ochib bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.",
  "Загружаем историю…": "Hikoya yuklanmoqda…", "Не удалось открыть историю. Проверьте интернет и попробуйте ещё раз.": "Hikoyani ochib bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.",
  "История юнита или статья: 2 XP — каждый правильный ответ, но только если вы улучшили свой лучший результат; +10 XP — впервые 4 верных ответа из 5.": "Unit hikoyasi yoki maqola: 2 XP — har bir to'g'ri javob, lekin faqat eng yaxshi natijangizni yaxshilasangiz; +10 XP — birinchi marta 5 tadan 4 ta to'g'ri javob."
});
Object.assign(I18N.kaa, {
  "Грамматика и полезные фразы": "Grammatika hám paydalı sóz dizbekleri",
  "Набор слов": "Sózler toplamı", "Загружаем слова…": "Sózler júklenip atır…", "Не удалось загрузить слова. Проверьте интернет и попробуйте ещё раз.": "Sózlerdi júklep bolmadı. Internetti tekserip, qayta urınıp kóriń.", "Читать": "Oqıw", "История": "Gúrriń", "Читать историю юнита": "Unit gúrrińin oqıw", "Следующая история: Unit {n}": "Keyingi gúrriń: Unit {n}",
  "Истории по юнитам: сначала слова уроков A, B и C, потом чтение.": "Unitler boyınsha gúrrińler: aldın A, B hám C sabaqlarınıń sózleri, keyin oqıw.",
  "Следующая для вас": "Siz ushın keyingisi", "Статьи о науке. Новые слова из них вернутся в умном повторении.": "Ilim haqqında maqalalar. Olardaǵı jańa sózler aqıllı tákirarlawda qaytadı.", "{m} мин · {n} новых слов": "{m} minut · {n} jańa sóz",
  "Следующая статья": "Keyingi maqala", "Загружаем статью…": "Maqala júklenbekte…", "Не удалось открыть статью. Проверьте интернет и попробуйте ещё раз.": "Maqalanı ashıw múmkin bolmadı. Internetti tekserip, qaytadan urınıp kóriń.",
  "Загружаем историю…": "Gúrriń júklenbekte…", "Не удалось открыть историю. Проверьте интернет и попробуйте ещё раз.": "Gúrrińdi ashıw múmkin bolmadı. Internetti tekserip, qaytadan urınıp kóriń.",
  "История юнита или статья: 2 XP — каждый правильный ответ, но только если вы улучшили свой лучший результат; +10 XP — впервые 4 верных ответа из 5.": "Unit gúrrińi yamasa maqala: 2 XP — hár bir durıs juwap, biraq tek eń jaqsı nátiyjeńizdi jaqsılasańız; +10 XP — birinshi ret 5 ten 4 durıs juwap."
});
/* the study sections have English names in every language (the teacher's decision, 2026-12-28) */
const SEC = { read: "Reading", reads: "Readings", arts: "Articles", gram: "Grammar", func: "Functions" }, secName = k => '<span lang="en">' + SEC[k] + '</span>';
const MONTHS_L = {
  uz: ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"],
  kaa: ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentyabr", "oktyabr", "noyabr", "dekabr"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
};
if (LANG === "en" && window.ROADMAP_EN) I18N.en = window.ROADMAP_EN;
const TXT = I18N[LANG] || I18N[TR];      // en.js did not come (weak internet): the language of the translations
/** the text s in the chosen language; as: which meaning, where another language needs two words («Повторить» = "Review" words, but "Try again" after an error) */
function L(s, as) { const t = TXT && as ? TXT[s + "|" + as] : null; return t != null ? t : TXT && TXT[s] != null ? TXT[s] : s; }
const swHtml = (act, list, on, label, cls) => '<div class="langsw' + (cls ? " " + cls : "") + '" role="group" aria-label="' + label + '">' + list.map(l => '<button type="button" data-act="' + act + '" data-v="' + l.k + '" aria-pressed="' + (l.k === on) + '" title="' + l.n + '">' + l.short + '</button>').join("") + '</div>';
const langSw = cls => swHtml("lang", UI_LANGS, LANG, L("Язык"), cls);
/** the English version only, so its label needs no translation */
const TR_LABEL = "Translate words into", trSw = () => swHtml("lang-tr", LANGS, TR, TR_LABEL);

const ICON = {
  palette: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.7-.8 1.7-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7H16a5 5 0 0 0 5-5c0-4-4-7.2-9-7.2z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10.5" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/></svg>',
  search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>',
  x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  speak: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3L11.5 6v12L7 14.5H4z" fill="currentColor" stroke-width="1.4"/><path d="M15 9.5a3.6 3.6 0 0 1 0 5M17.6 7a7 7 0 0 1 0 10"/></svg>',
  shuffle: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 4h4v4M20 4 4 20M4 4l5 5M15 15l5 5M16 20h4v-4"/></svg>',
  tg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.4 4.2 2.9 11.3c-1 .4-1 1.8.1 2.1l4.6 1.4 1.8 5.5c.3.8 1.3 1 1.9.4l2.6-2.5 4.8 3.5c.7.5 1.6.1 1.8-.7l3.1-14.6c.2-.9-.7-1.6-1.6-1.2zM9.6 14.5l-.4 3.9-1.3-4.2 9.7-6.4z"/></svg>',
  phone: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3.5h3.2l1.6 4.2-2.1 1.4a11 11 0 0 0 7.2 7.2l1.4-2.1 4.2 1.6V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.1 1.5 1.5 0 0 1 5 3.5z"/></svg>',
  user: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>'
};
