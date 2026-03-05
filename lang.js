const translations = {
    uz: {
        loader_text: "TIZIM YUKLANMOQDA...",
        menu_home: "HOME",
        menu_cards: "CARDS",
        menu_prizes: "PRIZES",
        menu_partners: "PARTNERS",
        menu_contact: "CONTACT",
        menu_buy: "BUY",
        open_case: "OPEN CASE",
        smoke_btn: "SMOKE",
        audio_btn: "AUDIO",
        sb_title: "CS2 UZBEKISTAN LEAGUE",
        sb_status: "MATCH STATUS: LIVE",
        planting: "PLANTING BOMB...",
        planted: "BOMB HAS BEEN PLANTED",
        slide1_title: "CS2 UZBEKISTAN",
        slide1_subtitle: "PRO LEAGUE",
        slide1_desc: "O'zbekistonda Kiber Sportning Yangi Davri",
        slide2_title: "TURNIR FORMATI",
        slide2_card1_title: "LIGA TIZIMI",
        slide2_card1_desc: "Jamoalar mavsum davomida o'zaro bellashadilar.",
        slide2_card2_title: "BALL YIG'ISH",
        slide2_card2_desc: "Har bir g'alaba va durang uchun ochkolar beriladi.",
        slide2_card3_title: "REYTING",
        slide2_card3_desc: "Eng ko'p ball to'plagan jamoalar final bosqichiga chiqadi.",
        slide3_title: "MUKOFOT JAMG'ARMASI",
        slide3_place1: "1-O'RIN",
        slide3_place2: "2-O'RIN",
        slide3_place3: "3-O'RIN",
        slide3_currency: "SO'M",
        slide4_title: "HAMKORLAR",
        slide4_desc1: "Hozircha loyiha ochiq hamkorlik uchun.",
        slide4_desc2: "Sizning logotipingiz shu yerda bo'lishi mumkin!",
        slide4_partner_btn: "HAMKOR BO'LING",
        slide5_title: "BOG'LANISH",
        slide5_desc1: "Savollar va Hamkorlik uchun:",
        slide5_desc2: "Katta o'yinlarga tayyormisiz?",
        opening_case: "OPENING..."
    },
    ru: {
        loader_text: "ЗАГРУЗКА СИСТЕМЫ...",
        menu_home: "ГЛАВНАЯ",
        menu_cards: "КАРТЫ",
        menu_prizes: "ПРИЗЫ",
        menu_partners: "ПАРТНЕРЫ",
        menu_contact: "КОНТАКТЫ",
        menu_buy: "КУПИТЬ",
        open_case: "ОТКРЫТЬ КЕЙС",
        smoke_btn: "ДЫМ",
        audio_btn: "АУДИО",
        sb_title: "CS2 UZBEKISTAN LEAGUE",
        sb_status: "СТАТУС МАТЧА: LIVE",
        planting: "УСТАНОВКА БОМБЫ...",
        planted: "БОМБА УСТАНОВЛЕНА",
        slide1_title: "CS2 UZBEKISTAN",
        slide1_subtitle: "PRO LEAGUE",
        slide1_desc: "Новая эра киберспорта в Узбекистане",
        slide2_title: "ФОРМАТ ТУРНИРА",
        slide2_card1_title: "СИСТЕМА ЛИГИ",
        slide2_card1_desc: "Команды соревнуются друг с другом в течение сезона.",
        slide2_card2_title: "НАБОР ОЧКОВ",
        slide2_card2_desc: "Очки начисляются за каждую победу и ничью.",
        slide2_card3_title: "РЕЙТИНГ",
        slide2_card3_desc: "Команды с наибольшим количеством очков выходят в финал.",
        slide3_title: "ПРИЗОВОЙ ФОНД",
        slide3_place1: "1-Е МЕСТО",
        slide3_place2: "2-Е МЕСТО",
        slide3_place3: "3-Е МЕСТО",
        slide3_currency: "СУМ",
        slide4_title: "ПАРТНЕРЫ",
        slide4_desc1: "Проект открыт для сотрудничества.",
        slide4_desc2: "Здесь может быть ваш логотип!",
        slide4_partner_btn: "СТАТЬ ПАРТНЕРОМ",
        slide5_title: "КОНТАКТЫ",
        slide5_desc1: "По вопросам сотрудничества:",
        slide5_desc2: "Готовы к большим играм?",
        opening_case: "ОТКРЫВАЕТСЯ..."
    },
    en: {
        loader_text: "SYSTEM LOADING...",
        menu_home: "HOME",
        menu_cards: "CARDS",
        menu_prizes: "PRIZES",
        menu_partners: "PARTNERS",
        menu_contact: "CONTACT",
        menu_buy: "BUY",
        open_case: "OPEN CASE",
        smoke_btn: "SMOKE",
        audio_btn: "AUDIO",
        sb_title: "CS2 UZBEKISTAN LEAGUE",
        sb_status: "MATCH STATUS: LIVE",
        planting: "PLANTING BOMB...",
        planted: "BOMB HAS BEEN PLANTED",
        slide1_title: "CS2 UZBEKISTAN",
        slide1_subtitle: "PRO LEAGUE",
        slide1_desc: "The New Era of Cybersport in Uzbekistan",
        slide2_title: "TOURNAMENT FORMAT",
        slide2_card1_title: "LEAGUE SYSTEM",
        slide2_card1_desc: "Teams compete against each other during the season.",
        slide2_card2_title: "SCORING",
        slide2_card2_desc: "Points are awarded for each win and draw.",
        slide2_card3_title: "RATING",
        slide2_card3_desc: "Teams with the most points advance to the finals.",
        slide3_title: "PRIZE POOL",
        slide3_place1: "1ST PLACE",
        slide3_place2: "2ND PLACE",
        slide3_place3: "3RD PLACE",
        slide3_currency: "UZS",
        slide4_title: "PARTNERS",
        slide4_desc1: "The project is currently open for partnership.",
        slide4_desc2: "Your logo could be here!",
        slide4_partner_btn: "BECOME A PARTNER",
        slide5_title: "CONTACT",
        slide5_desc1: "For questions and partnership:",
        slide5_desc2: "Are you ready for the big games?",
        opening_case: "OPENING..."
    }
};

let currentLang = 'uz';
const langs = ['uz', 'ru', 'en'];

function setLanguage(lang) {
    if (!translations[lang]) return;
    currentLang = lang;
    document.documentElement.lang = lang;

    // Update button text
    const langBtn = document.getElementById('langToggle');
    if (langBtn) {
        langBtn.textContent = lang.toUpperCase();
    }

    // Update text content with data-i18n
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang] && translations[lang][key]) {
            // Check if it's the loading text to keep the progress span
            if (key === 'loader_text') {
                const progressSpan = el.querySelector('#progress');
                el.innerHTML = translations[lang][key] + ' ';
                if (progressSpan) {
                    el.appendChild(progressSpan);
                }
            } else {
                el.textContent = translations[lang][key];
            }

            // if element has data-text attribute (for glitch effect) update it as well
            if (el.hasAttribute('data-text')) {
                el.setAttribute('data-text', translations[lang][key]);
            }
        }
    });

    // Optionally re-trigger any language-dependent UI animations
}

document.addEventListener('DOMContentLoaded', () => {
    // Initial setup
    setLanguage(currentLang);

    // Language Toggle Listener
    const langToggleBtn = document.getElementById('langToggle');
    if (langToggleBtn) {
        langToggleBtn.addEventListener('click', () => {
            const nextIndex = (langs.indexOf(currentLang) + 1) % langs.length;
            setLanguage(langs[nextIndex]);

            // Play a sound if audio context is available conceptually
            if (window.playSound) {
                window.playSound('hover'); // using hover sound for language toggle
            }
        });
    }
});
