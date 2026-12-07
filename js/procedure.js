// Procedure page has two sliders, so arrows and dots are looked up inside each slider's own block.
function initSlider(selector, options) {
    const slider = document.querySelector(selector);
    if (!slider) return;
    const wrap = slider.closest('.slider-wrap');

    new Swiper(slider, Object.assign({
        navigation: {
            nextEl: wrap.querySelector('.swiper-button-next'),
            prevEl: wrap.querySelector('.swiper-button-prev'),
        },
        pagination: {
            el: slider.querySelector('.swiper-pagination'),
            clickable: true,
        },
    }, options));
}

window.onload = function() {
    // before / after photos
    initSlider('.result-slider', {
        slidesPerView: 1,
        spaceBetween: 30,
    });

    // reviews of this procedure
    initSlider('.reviews-slider', {
        slidesPerView: 1,
        spaceBetween: 20,
        breakpoints: {
            769: { slidesPerView: 2, spaceBetween: 30 },
            1025: { slidesPerView: 3, spaceBetween: 30 },
        },
    });
};
