window.onload = function() {
    const swiper = new Swiper('.swiper', {
        slidesPerView: 1,
        spaceBetween: 20,
        breakpoints: {
            769: { slidesPerView: 2, spaceBetween: 30 },
            1025: { slidesPerView: 3, spaceBetween: 30 },
        },
        navigation: {
            nextEl: ".swiper-button-next",
            prevEl: ".swiper-button-prev",
        },
        pagination: {
            el: ".swiper-pagination",
            clickable: true,
            dynamicBullets: true,
        },
    });
};