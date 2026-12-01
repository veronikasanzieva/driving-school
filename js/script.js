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

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            body.classList.toggle('dark-theme');
            localStorage.setItem('theme', body.classList.contains('dark-theme') ? 'dark' : 'light');
        });
        if (localStorage.getItem('theme') === 'dark') body.classList.add('dark-theme');
    }

    if (contrastBtn) {
        contrastBtn.addEventListener('click', () => {
            body.classList.toggle('high-contrast');
            if(body.classList.contains('high-contrast')) body.classList.remove('dark-theme');
        });
    }

    let currentFontSize = 16;
    if (fontIncreaseBtn) {
        fontIncreaseBtn.addEventListener('click', () => {
            if (currentFontSize < 24) {
                currentFontSize += 2;
                document.documentElement.style.setProperty('--font-size-base', `${currentFontSize}px`);
            }
        });
    }
    if (fontDecreaseBtn) {
        fontDecreaseBtn.addEventListener('click', () => {
            if (currentFontSize > 12) {
                currentFontSize -= 2;
                document.documentElement.style.setProperty('--font-size-base', `${currentFontSize}px`);
            }
        });
    }

    // Озвучивание
    let isSpeaking = false;
    if (speakBtn) {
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
    }

    // ==========================================
    // БУРГЕР-МЕНЮ
    // ==========================================
    const menuToggle = document.querySelector('.menu-toggle');
    const siteNav = document.querySelector('.site-nav');

    if (menuToggle && siteNav) {
        menuToggle.addEventListener('click', () => {
            const isOpen = siteNav.classList.toggle('is-open');
            menuToggle.setAttribute('aria-expanded', isOpen);
            menuToggle.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
        });
        siteNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                siteNav.classList.remove('is-open');
                menuToggle.setAttribute('aria-expanded', 'false');
                menuToggle.setAttribute('aria-label', 'Открыть меню');
            });
        });
    }

    // ==========================================
    // КНОПКА "НАВЕРХ"
    // ==========================================
    const scrollTopBtn = document.getElementById('scroll-to-top');
    if (scrollTopBtn) {
        window.addEventListener('scroll', () => {
            scrollTopBtn.style.display = window.scrollY > 300 ? 'block' : 'none';
        });
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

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
        if (langBtn) langBtn.textContent = lang === 'ru' ? 'EN' : 'RU';
        localStorage.setItem('lang', lang);
    }
    if (currentLang === 'en') setLanguage('en');
    if (langBtn) {
        langBtn.addEventListener('click', () => {
            currentLang = currentLang === 'ru' ? 'en' : 'ru';
            setLanguage(currentLang);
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

    function nextSlide() {
        if (currentSlide >= slides.length - 1) {
            track.style.transition = 'none'; // Отключаем анимацию для мгновенного сброса
            currentSlide = 0;
            track.style.transform = `translateX(0)`;
            setTimeout(() => track.style.transition = 'transform 0.5s ease-in-out', 50); // Включаем обратно
        } else {
            currentSlide++;
            updateSlider();
        }
    }

    function prevSlide() {
        if (currentSlide <= 0) {
            currentSlide = slides.length - 1;
            updateSlider();
        } else {
            currentSlide--;
            updateSlider();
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
        if (nextBtn) nextBtn.addEventListener('click', nextSlide);
        if (prevBtn) prevBtn.addEventListener('click', prevSlide);
        
        if (fleetSlider) {
            fleetSlider.addEventListener('mouseenter', stopAutoplay);
            fleetSlider.addEventListener('mouseleave', startAutoplay);
            fleetSlider.addEventListener('focusin', stopAutoplay);
            fleetSlider.addEventListener('focusout', startAutoplay);
        }

        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!prefersReduced) startAutoplay();
    }

    // ==========================================
    // ТАБЫ (ВКЛАДКИ)
    // ==========================================
    const tablist = document.querySelector('.tablist');
    if (tablist) {
        const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
        const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

        function activateTab(index) {
            tabs.forEach((tab, i) => {
                const isActive = i === index;
                tab.classList.toggle('is-active', isActive);
                tab.setAttribute('aria-selected', isActive);
                tab.setAttribute('tabindex', isActive ? '0' : '-1');
                panels[i].hidden = !isActive;
            });
            tabs[index].focus();
        }

        tabs.forEach((tab, index) => {
            tab.addEventListener('click', () => activateTab(index));
            tab.addEventListener('keydown', (e) => {
                let newIndex = index;
                if (e.key === 'ArrowRight') newIndex = (index + 1) % tabs.length;
                else if (e.key === 'ArrowLeft') newIndex = (index - 1 + tabs.length) % tabs.length;
                else if (e.key === 'Home') newIndex = 0;
                else if (e.key === 'End') newIndex = tabs.length - 1;
                else return;
                e.preventDefault();
                activateTab(newIndex);
            });
        });
    }

    // ==========================================
    // МОДАЛКА «НАПИСАТЬ МНЕ» (В КОНТАКТАХ)
    // ==========================================
    const contactModal = document.getElementById('contact-modal');
    const openContactModalBtn = document.getElementById('open-contact-modal');
    const closeContactModal = document.getElementById('close-contact-modal');

    function hideContactModal() { 
        if (contactModal) contactModal.classList.remove('show'); 
    }

    if (openContactModalBtn && contactModal) {
        openContactModalBtn.addEventListener('click', () => {
            contactModal.classList.add('show');
        });

        if (closeContactModal) {
            closeContactModal.addEventListener('click', hideContactModal);
            closeContactModal.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hideContactModal(); }
            });
        }

        window.addEventListener('click', (e) => { if (e.target === contactModal) hideContactModal(); });
        window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && contactModal.classList.contains('show')) hideContactModal(); });
    }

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