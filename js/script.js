document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // БАЗОВЫЕ ФУНКЦИИ
    // ==========================================
    const body = document.body;
    const themeBtn = document.getElementById('theme-toggle');
    const contrastBtn = document.getElementById('contrast-toggle');
    const fontIncreaseBtn = document.getElementById('font-increase');
    const fontDecreaseBtn = document.getElementById('font-decrease');
    const speakBtn = document.getElementById('speak-btn');

    themeBtn.addEventListener('click', () => {
        body.classList.toggle('dark-theme');
        localStorage.setItem('theme', body.classList.contains('dark-theme') ? 'dark' : 'light');
    });
    if (localStorage.getItem('theme') === 'dark') body.classList.add('dark-theme');

    contrastBtn.addEventListener('click', () => {
        body.classList.toggle('high-contrast');
        if(body.classList.contains('high-contrast')) body.classList.remove('dark-theme');
    });

    let currentFontSize = 16;
    fontIncreaseBtn.addEventListener('click', () => {
        if (currentFontSize < 24) {
            currentFontSize += 2;
            document.documentElement.style.setProperty('--font-size-base', `${currentFontSize}px`);
        }
    });
    fontDecreaseBtn.addEventListener('click', () => {
        if (currentFontSize > 12) {
            currentFontSize -= 2;
            document.documentElement.style.setProperty('--font-size-base', `${currentFontSize}px`);
        }
    });

    // Озвучивание
    let isSpeaking = false;
    speakBtn.addEventListener('click', () => {
        if (isSpeaking) {
            window.speechSynthesis.cancel();
            isSpeaking = false;
            speakBtn.textContent = '🔊 Озвучить';
        } else {
            window.speechSynthesis.cancel();
            const textToRead = document.querySelector('main').innerText;
            const utterance = new SpeechSynthesisUtterance(textToRead);
            utterance.lang = 'ru-RU';
            utterance.onend = () => {
                isSpeaking = false;
                speakBtn.textContent = '🔊 Озвучить';
            };
            window.speechSynthesis.speak(utterance);
            isSpeaking = true;
            speakBtn.textContent = '🛑 Стоп';
        }
    });

    // ==========================================
    // КНОПКА "НАВЕРХ"
    // ==========================================
    const scrollTopBtn = document.getElementById('scroll-to-top');
    window.addEventListener('scroll', () => {
        scrollTopBtn.style.display = window.scrollY > 300 ? 'block' : 'none';
    });
    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ==========================================
    // ПЛАВНАЯ ПРОКРУТКА
    // ==========================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            const targetElement = document.querySelector(href);
            if (targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // ==========================================
    // АНИМАЦИЯ КАРТОЧЕК
    // ==========================================
    const cardsToAnimate = document.querySelectorAll('.animate-on-scroll');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    cardsToAnimate.forEach(card => observer.observe(card));

    // ==========================================
    // ПЕРЕКЛЮЧЕНИЕ ЯЗЫКА
    // ==========================================
    const langBtn = document.getElementById('lang-toggle');
    let currentLang = localStorage.getItem('lang') || 'ru';

    function setLanguage(lang) {
        document.querySelectorAll('[data-ru]').forEach(el => {
            el.textContent = el.getAttribute(`data-${lang}`);
        });
        langBtn.textContent = lang === 'ru' ? 'EN' : 'RU';
        localStorage.setItem('lang', lang);
    }
    if (currentLang === 'en') setLanguage('en');
    langBtn.addEventListener('click', () => {
        currentLang = currentLang === 'ru' ? 'en' : 'ru';
        setLanguage(currentLang);
    });

    // ==========================================
    // ПОИСК
    // ==========================================
    const searchInput = document.getElementById('search-input');
    const serviceCards = document.querySelectorAll('#services-grid .card');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchText = e.target.value.toLowerCase();
            serviceCards.forEach(card => {
                const title = card.querySelector('h3').textContent.toLowerCase();
                const text = card.querySelector('p').textContent.toLowerCase();
                card.classList.toggle('hidden', !(title.includes(searchText) || text.includes(searchText)));
            });
        });
    }

    // ==========================================
    // СЛАЙДЕР: БЕСКОНЕЧНЫЙ + АВТОПРОКРУТКА
    // ==========================================
    const track = document.getElementById('slider-track');
    const slides = track ? Array.from(track.children) : [];
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const fleetSlider = document.getElementById('fleet-slider');

    let currentSlide = 0;
    let autoplayTimer = null;
    const AUTOPLAY_MS = 5000;

    function updateSlider() {
        track.style.transition = 'transform 0.5s ease-in-out';
        track.style.transform = `translateX(-${currentSlide * 100}%)`;
    }

    function goToSlide(index) {
        currentSlide = index;
        updateSlider();
    }

    function nextSlide() {
        // Бесконечность: если последний — перескакиваем на первый
        if (currentSlide >= slides.length - 1) {
            goToSlide(0);
        } else {
            goToSlide(currentSlide + 1);
        }
    }

    function prevSlide() {
        if (currentSlide <= 0) {
            goToSlide(slides.length - 1);
        } else {
            goToSlide(currentSlide - 1);
        }
    }

    function startAutoplay() {
        stopAutoplay();
        autoplayTimer = setInterval(nextSlide, AUTOPLAY_MS);
    }

    function stopAutoplay() {
        if (autoplayTimer) {
            clearInterval(autoplayTimer);
            autoplayTimer = null;
        }
    }

    if (track && slides.length > 0) {
        nextBtn.addEventListener('click', nextSlide);
        prevBtn.addEventListener('click', prevSlide);

        // Пауза при наведении
        fleetSlider.addEventListener('mouseenter', stopAutoplay);
        fleetSlider.addEventListener('mouseleave', startAutoplay);
        // Пауза при фокусе клавиатуры
        fleetSlider.addEventListener('focusin', stopAutoplay);
        fleetSlider.addEventListener('focusout', startAutoplay);

        // Уважаем prefers-reduced-motion
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!prefersReduced) startAutoplay();
    }

    // ==========================================
    // МОДАЛКА «ПОДРОБНЕЕ»
    // ==========================================
    const modal = document.getElementById('modal');
    const closeModal = document.getElementById('close-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalText = document.getElementById('modal-text');
    const detailsBtns = document.querySelectorAll('.details-btn');

    function openModal() { modal.classList.add('show'); }
    function hideModal() { modal.classList.remove('show'); }

    detailsBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.card');
            const title = card.querySelector('h3').textContent;
            const text = card.querySelector('p').textContent;
            modalTitle.textContent = title;
            modalText.textContent = `Подробная информация: ${text} Стоимость обучения уточняйте по телефону.`;
            openModal();
        });
    });

    closeModal.addEventListener('click', hideModal);
    closeModal.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hideModal(); }
    });
    window.addEventListener('click', (e) => { if (e.target === modal) hideModal(); });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('show')) hideModal(); });

    // ==========================================
    // МОДАЛКА «НАПИСАТЬ МНЕ» (из карточек проектов)
    // ==========================================
    const contactModal = document.getElementById('contact-modal');
    const closeContactModal = document.getElementById('close-contact-modal');
    const contactSubject = document.getElementById('contact-modal-subject');
    const contactProjectField = document.getElementById('contact-project-field');
    const contactBtns = document.querySelectorAll('.contact-project-btn');

    function hideContactModal() { contactModal.classList.remove('show'); }

    contactBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const project = btn.getAttribute('data-project') || 'Проект';
            contactSubject.textContent = `Проект: ${project}`;
            contactProjectField.value = project;
            contactModal.classList.add('show');
        });
    });

    closeContactModal.addEventListener('click', hideContactModal);
    closeContactModal.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hideContactModal(); }
    });
    window.addEventListener('click', (e) => { if (e.target === contactModal) hideContactModal(); });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && contactModal.classList.contains('show')) hideContactModal(); });

    // ==========================================
    // МИНИ-ТЕСТ ПО ПДД
    // ==========================================
    const quizData = [
        { question: "Какой знак разрешает движение только прямо?", options: ["Синий круг со стрелкой вправо", "Синий круг со стрелкой вверх", "Красный круг с белой полосой"], correct: 1 },
        { question: "С какой максимальной скоростью можно двигаться в жилой зоне?", options: ["20 км/ч", "40 км/ч", "60 км/ч"], correct: 0 },
        { question: "Разрешено ли вам пересечь сплошную линию разметки?", options: ["Да, если нет машин", "Нет, категорически запрещено", "Да, при обгоне тихоходного ТС"], correct: 1 }
    ];

    const quizContainer = document.getElementById('quiz-container');
    const checkBtn = document.getElementById('check-quiz-btn');
    const resultOutput = document.getElementById('quiz-result');

    if (quizContainer && checkBtn) {
        quizData.forEach((item, index) => {
            const block = document.createElement('div');
            block.classList.add('question-block');
            block.innerHTML = `<h3>${index + 1}. ${item.question}</h3>` +
                item.options.map((opt, i) => `<label><input type="radio" name="q${index}" value="${i}"> ${opt}</label>`).join('');
            quizContainer.appendChild(block);
        });

        checkBtn.addEventListener('click', () => {
            let score = 0;
            let answeredAll = true;
            quizData.forEach((item, index) => {
                const selected = document.querySelector(`input[name="q${index}"]:checked`);
                if (selected) {
                    if (parseInt(selected.value) === item.correct) score++;
                } else {
                    answeredAll = false;
                }
            });
            if (!answeredAll) {
                resultOutput.textContent = "Пожалуйста, ответьте на все вопросы!";
                resultOutput.style.color = "#ff9800";
            } else {
                resultOutput.style.color = "var(--text-color)";
                resultOutput.textContent = `Ваш результат: ${score} из ${quizData.length}. ` +
                    (score === quizData.length ? "Отлично!" : (score >= 2 ? "Хорошо." : "Нужно повторить ПДД."));
            }
        });
    }
});