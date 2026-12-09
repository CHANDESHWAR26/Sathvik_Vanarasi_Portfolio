(function () {
    'use strict';
    document.documentElement.classList.add('js');

    /* ================= EASY SETTINGS ================= */
    // 1) Add photo file names here (put the files in the assets/ folder). The Gallery section appears automatically.
    //    Example: var GALLERY = ['assets/photo1.jpg', 'assets/photo2.jpg'];
    var GALLERY = ['assets/gallery-1.jpg', 'assets/gallery-2.jpg', 'assets/gallery-3.jpg', 'assets/gallery-4.jpg', 'assets/gallery-5.jpg'];

    // 2) Contact form: leave empty to open the visitor's email app, or paste a free Formspree/Web3Forms endpoint
    //    so messages arrive straight in your inbox without opening an email app.
    var FORM_ENDPOINT = '';
    var CONTACT_EMAIL = 'sidhuvanarasi8@gmail.com';

    var DOB = new Date(2008, 0, 4); // 4 Jan 2008
    /* ================================================= */

    var header = document.querySelector('.site-header');
    var nav = document.getElementById('nav');
    var toggle = document.getElementById('menuToggle');

    // Footer year
    var yr = document.getElementById('year');
    if (yr) yr.textContent = new Date().getFullYear();

    // Age from date of birth
    var now = new Date();
    var age = now.getFullYear() - DOB.getFullYear();
    if (now < new Date(now.getFullYear(), DOB.getMonth(), DOB.getDate())) age--;
    ['statAge', 'profileAge'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.textContent = age;
    });

    // Photo fallback
    var hero = document.getElementById('heroPhoto');
    function heroFallback() {
        if (hero.getAttribute('src') !== 'assets/placeholder.svg') hero.src = 'assets/placeholder.svg';
    }
    if (hero) {
        hero.addEventListener('error', heroFallback);
        if (hero.complete && hero.naturalWidth === 0) heroFallback();
    }

    // Gallery + lightbox
    if (GALLERY.length) {
        var grid = document.getElementById('galleryGrid');
        if (GALLERY.length === 5) grid.classList.add('five');
        var lb = document.getElementById('lightbox'), lbImg = document.getElementById('lbImg');
        var cur = 0, lastFocus = null;
        var show = function (i) {
            cur = (i + GALLERY.length) % GALLERY.length;
            lbImg.src = GALLERY[cur];
            lbImg.alt = 'Vanarasi Sathvik photo ' + (cur + 1);
        };
        var openLb = function (i) { lastFocus = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; document.getElementById('lbClose').focus(); };
        var closeLb = function () { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };
        GALLERY.forEach(function (src, i) {
            var b = document.createElement('button');
            b.type = 'button'; b.className = 'gal-item reveal'; b.setAttribute('aria-label', 'Open photo ' + (i + 1));
            var img = document.createElement('img');
            img.src = src; img.loading = 'lazy'; img.alt = 'Vanarasi Sathvik photo ' + (i + 1);
            b.appendChild(img);
            b.addEventListener('click', function () { openLb(i); });
            grid.appendChild(b);
        });
        document.getElementById('lbClose').addEventListener('click', closeLb);
        document.getElementById('lbPrev').addEventListener('click', function () { show(cur - 1); });
        document.getElementById('lbNext').addEventListener('click', function () { show(cur + 1); });
        lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
        document.addEventListener('keydown', function (e) {
            if (lb.hidden) return;
            if (e.key === 'Escape') closeLb();
            if (e.key === 'ArrowLeft') show(cur - 1);
            if (e.key === 'ArrowRight') show(cur + 1);
        });
        document.getElementById('gallery').hidden = false;
        document.getElementById('navGallery').hidden = false;
    }

    var links = document.querySelectorAll('.nav ul a');

    // Header shadow on scroll
    function onScroll() { header.classList.toggle('scrolled', window.scrollY > 10); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Mobile menu
    function setMenu(open) {
        nav.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    links.forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

    // Reveal on scroll
    var revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        var ro = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); }
            });
        }, { threshold: 0.12 });
        revealEls.forEach(function (el) { ro.observe(el); });
    } else {
        revealEls.forEach(function (el) { el.classList.add('in'); });
    }

    // Active nav link on scroll
    var sections = Array.prototype.map.call(links, function (a) {
        return document.querySelector(a.getAttribute('href'));
    });
    if ('IntersectionObserver' in window) {
        var so = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) {
                    links.forEach(function (a) {
                        a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id);
                    });
                }
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        sections.forEach(function (s) { if (s) so.observe(s); });
    }

    // Contact form
    var form = document.getElementById('contactForm');
    var status = document.getElementById('formStatus');
    function say(msg, cls) { status.textContent = msg; status.className = 'form-status ' + (cls || ''); }

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var f = form.elements;
        var ok = true;
        ['name', 'email', 'message'].forEach(function (n) {
            var bad = !f[n].value.trim() || (n === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f[n].value.trim()));
            f[n].classList.toggle('invalid', bad);
            if (bad) ok = false;
        });
        if (!ok) { say('Please fill in your name, a valid email and a message.', 'err'); return; }
        if (f._gotcha.value) return; // spam trap

        var data = {
            name: f.name.value.trim(), email: f.email.value.trim(),
            type: f.type.value, message: f.message.value.trim()
        };

        if (FORM_ENDPOINT) {
            say('Sending...');
            fetch(FORM_ENDPOINT, {
                method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(data)
            }).then(function (r) {
                if (!r.ok) throw new Error('fail');
                form.reset(); say('Thank you! Your message has been sent.', 'ok');
            }).catch(function () {
                say('Could not send right now. Please email ' + CONTACT_EMAIL + ' directly.', 'err');
            });
        } else {
            var subject = encodeURIComponent('Portfolio enquiry: ' + data.type);
            var body = encodeURIComponent(data.message + '\n\nFrom: ' + data.name + ' (' + data.email + ')');
            window.location.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + subject + '&body=' + body;
            say('Opening your email app to send the message...', 'ok');
        }
    });
})();
