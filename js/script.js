// Mobile menu: the burger button opens and closes the header menu.
const burger = document.querySelector('.header .burger');
const header = document.querySelector('.header');

if (burger && header) {
    burger.addEventListener('click', () => {
        const isOpen = header.classList.toggle('menu-open');
        burger.setAttribute('aria-expanded', isOpen);
    });
}

// ---------------------------------------------------------------------------
// Consultation buttons (.btn-viber) are viber:// links.
// On a phone the link opens the Viber chat right away. On a computer Viber is
// often not installed and the link would do nothing, so a window opens instead:
// phone number with a copy button, QR code for the phone camera, and a link to
// Viber Desktop for those who have it.
// ---------------------------------------------------------------------------

const QR_LIBRARY = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js';

// touch screen without a mouse = phone or tablet
function isTouchDevice() {
    return window.matchMedia('(hover: none) and (pointer: coarse)').matches;
}

// "viber://chat?number=%2B380971234567" -> "+380971234567"
function numberFromLink(href) {
    const match = href.match(/number=([^&]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

// "+380971234567" -> "+38 (097) 123-45-67"
function formatNumber(number) {
    const m = number.match(/^\+38(0\d{2})(\d{3})(\d{2})(\d{2})$/);
    return m ? `+38 (${m[1]}) ${m[2]}-${m[3]}-${m[4]}` : number;
}

// the QR library is loaded once, the first time the window opens
let qrLibraryPromise = null;
function loadQrLibrary() {
    if (!qrLibraryPromise) {
        qrLibraryPromise = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = QR_LIBRARY;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }
    return qrLibraryPromise;
}

let viberModal = null;
let lastFocused = null;

function createViberModal() {
    const modal = document.createElement('div');
    modal.className = 'viber-modal';
    modal.hidden = true;
    modal.innerHTML = `
        <div class="viber-modal-box" role="dialog" aria-modal="true" aria-labelledby="viber-modal-title">
            <button class="viber-modal-close" type="button" aria-label="Закрити"><i class="fa-solid fa-xmark"></i></button>
            <span class="viber-modal-icon"><i class="fa-brands fa-viber"></i></span>
            <h2 class="h2" id="viber-modal-title">Напишіть мені у Viber</h2>
            <p class="viber-modal-text">Відскануйте QR-код камерою телефону — відкриється чат у Viber.</p>
            <div class="viber-modal-qr"></div>
            <div class="viber-modal-number">
                <span class="number"></span>
                <button class="viber-modal-copy" type="button"><i class="fa-regular fa-copy"></i><span>Скопіювати</span></button>
            </div>
            <a class="viber-modal-desktop link" href="#">Відкрити Viber на комп'ютері</a>
        </div>`;
    document.body.appendChild(modal);

    // close: cross, click on the dark background, Esc
    modal.querySelector('.viber-modal-close').addEventListener('click', closeViberModal);
    modal.addEventListener('click', event => {
        if (event.target === modal) closeViberModal();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !modal.hidden) closeViberModal();
    });

    modal.querySelector('.viber-modal-copy').addEventListener('click', copyNumber);
    return modal;
}

function openViberModal(href) {
    if (!viberModal) viberModal = createViberModal();

    const number = numberFromLink(href);
    viberModal.dataset.number = number;
    viberModal.querySelector('.number').textContent = formatNumber(number);
    viberModal.querySelector('.viber-modal-desktop').href = href;
    viberModal.querySelector('.viber-modal-copy span').textContent = 'Скопіювати';

    const qrBox = viberModal.querySelector('.viber-modal-qr');
    qrBox.innerHTML = '';
    loadQrLibrary()
        .then(() => {
            const qr = qrcode(0, 'M');
            qr.addData(href);
            qr.make();
            qrBox.innerHTML = qr.createSvgTag({ cellSize: 5, margin: 0, scalable: true });
        })
        .catch(() => {
            // no internet to the CDN: the number and the copy button still work
            qrBox.hidden = true;
        });

    lastFocused = document.activeElement;
    viberModal.hidden = false;
    document.body.classList.add('modal-open');
    viberModal.querySelector('.viber-modal-close').focus();
}

function closeViberModal() {
    viberModal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocused) lastFocused.focus();
}

// old way of copying: select text in a hidden field and run the copy command;
// works where the clipboard API is blocked (http, embedded browsers)
function copyWithSelection(text) {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    viberModal.appendChild(field);
    field.select();
    const copied = document.execCommand('copy');
    field.remove();
    return copied;
}

function copyNumber() {
    const label = viberModal.querySelector('.viber-modal-copy span');
    const number = viberModal.dataset.number;
    const done = ok => { label.textContent = ok ? 'Скопійовано' : 'Не вдалося'; };

    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(number)
            .then(() => done(true))
            .catch(() => done(copyWithSelection(number)));
    } else {
        done(copyWithSelection(number));
    }
}

document.querySelectorAll('.btn-viber').forEach(button => {
    button.addEventListener('click', event => {
        if (isTouchDevice()) return; // phone: let the link open Viber
        event.preventDefault();
        openViberModal(button.getAttribute('href'));
    });
});
