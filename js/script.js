// Mobile menu: the burger button opens and closes the header menu.
const burger = document.querySelector('.header .burger');
const header = document.querySelector('.header');

if (burger && header) {
    burger.addEventListener('click', () => {
        const isOpen = header.classList.toggle('menu-open');
        burger.setAttribute('aria-expanded', isOpen);
    });
}
