document.addEventListener("DOMContentLoaded", () => {
    const menuButton = document.querySelector(".mobile-menu-button");
    const mobileMenu = document.querySelector(".mobile-menu");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (menuButton && mobileMenu) {
        const desktop = window.matchMedia("(min-width: 901px)");
        const background = document.querySelectorAll("main, .site-footer, .site-header .brand");
        const menuLinks = [...mobileMenu.querySelectorAll("a")];
        const openLabel = menuButton.getAttribute("aria-label");
        let isOpen = false;

        const setMenuOpen = (open, returnFocus = false) => {
            isOpen = open;
            mobileMenu.hidden = !open;
            mobileMenu.classList.toggle("open", open);
            document.body.classList.toggle("menu-open", open);
            menuButton.setAttribute("aria-expanded", String(open));
            menuButton.setAttribute("aria-label", open ? menuButton.dataset.close : openLabel);
            background.forEach(element => { element.inert = open; });
            if (open) menuLinks[0]?.focus();
            else if (returnFocus) menuButton.focus();
        };

        menuButton.hidden = false;
        menuButton.addEventListener("click", () => setMenuOpen(!isOpen, isOpen));
        menuLinks.forEach(link => link.addEventListener("click", () => setMenuOpen(false)));
        desktop.addEventListener("change", () => setMenuOpen(false));

        document.addEventListener("keydown", event => {
            if (!isOpen) return;
            if (event.key === "Escape") {
                event.preventDefault();
                setMenuOpen(false, true);
            } else if (event.key === "Tab") {
                const controls = [menuButton, ...menuLinks];
                const index = controls.indexOf(document.activeElement);
                const next = (index + (event.shiftKey ? -1 : 1) + controls.length) % controls.length;
                event.preventDefault();
                controls[next].focus();
            }
        });
    }

    // Po starcie doczytuje zdjęcia z dalszych sekcji, żeby były gotowe przy skoku z menu.
    window.addEventListener("load", () => document.querySelectorAll('img[loading="lazy"]').forEach(image => { image.loading = "eager"; }));

    // Zmiana języka: nowa strona przejmuje przewinięcie i ustawienie kamery.
    const saved = JSON.parse(sessionStorage.getItem("lang-state") || "null") || {};
    sessionStorage.removeItem("lang-state");
    if (saved.scroll) window.scrollTo({ top: saved.scroll * document.documentElement.scrollHeight, behavior: "instant" });
    const state = {};

    const lang = document.querySelector(".lang");
    if (lang) {
        lang.addEventListener("click", event => {
            if (!event.target.closest("a")) return;
            state.scroll = window.scrollY / document.documentElement.scrollHeight;
            state.saveCamera?.();
            try { sessionStorage.setItem("lang-state", JSON.stringify(state)); } catch { /* brak miejsca: zwykłe przejście */ }
        });
        document.addEventListener("click", event => { if (!lang.contains(event.target)) lang.open = false; });
        lang.addEventListener("keydown", event => {
            if (event.key !== "Escape") return;
            lang.open = false;
            lang.querySelector("summary").focus();
        });
    }

    const stage = document.querySelector(".tech-stage");
    document.querySelectorAll(".tech-radio").forEach(radio => radio.addEventListener("change", () =>
        stage.scrollIntoView({ block: "nearest", behavior: reducedMotion.matches ? "auto" : "smooth" })));

    const camera = document.querySelector(".camera");
    if (camera && !reducedMotion.matches) {
        const scan = () => {
            camera.classList.remove("scanning");
            void camera.offsetWidth;
            camera.classList.add("scanning");
        };
        scan();
        camera.addEventListener("pointerenter", scan);

        // Klatki obrotu (siatka 5 x 5): z myszą kamera idzie za kursorem, na dotyk za palcem i przewijaniem.
        const mouse = window.matchMedia("(hover: hover) and (min-width: 901px)").matches;
        if (mouse || !navigator.connection?.saveData) {
            const COLUMNS = 5, LAST = 24, START = 10;
            const LENS = [[22.1, 50.3, 11.4], [31.2, 51.7, 15.1], [42.4, 52.6, 17.4]]; // [x, y, szerokość] obiektywu w %, dla klatek 0, 12, 24
            const canvas = camera.querySelector("canvas");
            if (!mouse) [canvas.width, canvas.height] = [800, 576];
            const context = canvas.getContext("2d");
            let frames, last = 0;
            let position = saved.position ?? START, target = position, drawn = -1, running = false;

            // Linia skanowania trzyma się obiektywu.
            const aim = frame => {
                const half = frame < 12 ? 0 : 1, mix = frame / 12 - half;
                ["--lens-x", "--lens-y", "--lens-w"].forEach((name, i) =>
                    camera.style.setProperty(name, LENS[half][i] + (LENS[half + 1][i] - LENS[half][i]) * mix + "%"));
            };
            if (saved.image) {
                camera.querySelector("img").src = saved.image;
                aim(saved.position);
            }

            const draw = () => {
                const frame = Math.round(position);
                if (frame === drawn) return;
                drawn = frame;
                const { width, height } = canvas;
                context.clearRect(0, 0, width, height);
                context.drawImage(frames, frame % COLUMNS * width, Math.floor(frame / COLUMNS) * height, width, height, 0, 0, width, height);
                aim(frame);
            };
            const step = now => {
                position += (target - position) * (1 - Math.exp(-Math.min(now - last, 50) / 90));
                last = now;
                running = !reducedMotion.matches && Math.abs(target - position) > .05;
                draw();
                if (running) requestAnimationFrame(step);
            };
            const turnTo = value => {
                target = Math.min(LAST, Math.max(0, value));
                camera.classList.add("live");
                if (!running) { running = true; last = performance.now(); requestAnimationFrame(step); }
            };
            const start = bitmap => {
                frames = bitmap;
                draw();
                state.saveCamera = () => {
                    state.position = drawn;
                    state.image = canvas.toDataURL("image/webp", .9);
                };
                if (mouse) {
                    camera.classList.add("live");
                    window.addEventListener("pointermove", event => {
                        if (event.pointerType === "touch" || window.scrollY > window.innerHeight) return;
                        turnTo(event.clientX / window.innerWidth * LAST);
                    }, { passive: true });
                    return;
                }
                let fingerX = null, scroll = window.scrollY;
                camera.addEventListener("pointerdown", event => { fingerX = event.clientX; });
                camera.addEventListener("pointermove", event => {
                    if (fingerX === null) return;
                    turnTo(target + (event.clientX - fingerX) / camera.clientWidth * LAST * 1.3);
                    fingerX = event.clientX;
                });
                ["pointerup", "pointercancel"].forEach(name => window.addEventListener(name, () => { fingerX = null; }));
                window.addEventListener("scroll", () => {
                    const moved = window.scrollY - scroll;
                    scroll = window.scrollY;
                    if (scroll < window.innerHeight * 1.5) turnTo(target + moved / window.innerHeight * 18);
                }, { passive: true });
            };
            // Dekodowanie poza głównym wątkiem; przy błędzie zostaje statyczna kamera.
            const load = () => fetch(`/assets/camera-frames${mouse ? "" : "-mobile"}.webp`)
                .then(response => response.ok ? response.blob() : Promise.reject())
                .then(blob => createImageBitmap(blob))
                .then(start)
                .catch(() => {});
            if (mouse) load();
            else window.addEventListener("load", load);
        }
    }

    if ('IntersectionObserver' in window) {
        const navLinks = [...document.querySelectorAll('.desktop-nav a')];
        const observer = new IntersectionObserver(entries => {
            const visible = entries.filter(entry => entry.isIntersecting).at(-1);
            if (!visible) return;
            navLinks.forEach(link => {
                if (link.hash === '#' + visible.target.id) link.setAttribute('aria-current', 'location');
                else link.removeAttribute('aria-current');
            });
        }, {rootMargin: '-15% 0px -55% 0px', threshold: 0});
        document.querySelectorAll('main > section[id]').forEach(section => observer.observe(section));
    }
});
