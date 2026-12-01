document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // КОМПОНЕНТ 1: БУРГЕР-МЕНЮ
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
    // КОМПОНЕНТ 2: МОДАЛЬНОЕ ОКНО (универсальное)
    // ==========================================
    let lastFocused = null;

    function openModal(modal) {
        if (!modal) return;
        lastFocused = document.activeElement;
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
        const focusable = modal.querySelector('button, [href], input, textarea, [tabindex]:not([tabindex="-1"])');
        if (focusable) focusable.focus();
    }

    function closeModal(modal) {
        if (!modal) return;
        modal.classList.remove('show');
        document.body.style.overflow = '';
        if (lastFocused) lastFocused.focus();
    }

    // Открытие по data-open-modal
    document.querySelectorAll('[data-open-modal]').forEach(btn => {
        btn.addEventListener('click', () => {
            const selector = btn.getAttribute('data-open-modal');
            openModal(document.querySelector(selector));
        });
    });

    // Закрытие по data-close-modal, клику на фон, Escape
    document.querySelectorAll('.modal').forEach(modal => {
        modal.querySelectorAll('[data-close-modal]').forEach(btn => {
            btn.addEventListener('click', () => closeModal(modal));
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal(modal);
        });

        modal.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeModal(modal);
        });
    });

    // ==========================================
    // КОМПОНЕНТ 3: СЛАЙДЕР (бесконечный + автопрокрутка)
    // ==========================================
    const track = document.getElementById('demo-slider-track');
    const sliderContainer = document.getElementById('demo-slider');
    const prevBtn = document.getElementById('demo-prev');
    const nextBtn = document.getElementById('demo-next');

    if (track && sliderContainer) {
        const slides = Array.from(track.children);
        let current = 0;
        let timer = null;
        const DELAY = 5000;

        const update = () => {
            track.style.transition = 'transform 0.5s ease-in-out';
            track.style.transform = `translateX(-${current * 100}%)`;
        };

        const next = () => {
            current = (current + 1) % slides.length;
            update();
        };

        const prev = () => {
            current = (current - 1 + slides.length) % slides.length;
            update();
        };

        const start = () => {
            stop();
            timer = setInterval(next, DELAY);
        };

        const stop = () => {
            if (timer) { clearInterval(timer); timer = null; }
        };

        nextBtn.addEventListener('click', () => { next(); start(); });
        prevBtn.addEventListener('click', () => { prev(); start(); });

        sliderContainer.addEventListener('mouseenter', stop);
        sliderContainer.addEventListener('mouseleave', start);
        sliderContainer.addEventListener('focusin', stop);
        sliderContainer.addEventListener('focusout', start);

        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!prefersReduced) start();
    }

    // ==========================================
    // КОМПОНЕНТ 4: ТАБЫ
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
});