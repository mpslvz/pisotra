const benefits = document.querySelector('.store-benefits');
const benefitSlides = [...benefits.querySelectorAll('.benefit-slide')];
const benefitControls = benefits.querySelector('.benefits-controls');
const benefitSelectors = [...benefitControls.querySelectorAll('[data-benefit]')];
const benefitPlayback = benefitControls.querySelector('.benefit-play');
const benefitRegion = benefits.querySelector('.benefits-slides');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let currentBenefit = 0;
let playingBenefits = !reducedMotion.matches;
let benefitTimer;

function showBenefit(index) {
  currentBenefit = (index + benefitSlides.length) % benefitSlides.length;
  benefitSlides.forEach((slide, position) => {
    slide.hidden = position !== currentBenefit;
    benefitSelectors[position].setAttribute('aria-pressed', String(position === currentBenefit));
  });
}

function scheduleBenefit() {
  clearTimeout(benefitTimer);
  benefitRegion.setAttribute('aria-live', playingBenefits ? 'off' : 'polite');
  benefitPlayback.setAttribute('aria-label', playingBenefits ? 'Pausar avisos' : 'Reproduzir avisos');
  benefitPlayback.querySelector('use').setAttribute('href', playingBenefits ? '#i-pause' : '#i-play');
  if (playingBenefits && !document.hidden) {
    benefitTimer = setTimeout(() => {
      showBenefit(currentBenefit + 1);
      scheduleBenefit();
    }, 5000);
  }
}

benefitSelectors.forEach((button, index) => button.addEventListener('click', () => {
  playingBenefits = false;
  scheduleBenefit();
  showBenefit(index);
}));
benefitPlayback.addEventListener('click', () => {
  playingBenefits = !playingBenefits;
  scheduleBenefit();
});
reducedMotion.addEventListener('change', event => {
  if (event.matches) {
    playingBenefits = false;
    scheduleBenefit();
  }
});
document.addEventListener('visibilitychange', scheduleBenefit);
showBenefit(0);
benefitControls.hidden = false;
scheduleBenefit();
