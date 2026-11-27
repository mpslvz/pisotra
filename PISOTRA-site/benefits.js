const benefits = document.querySelector('.store-benefits');
const benefitSlides = [...benefits.querySelectorAll('.benefit-slide')];
const benefitControls = benefits.querySelector('.benefits-controls');
const benefitSelectors = [...benefitControls.querySelectorAll('[data-benefit]')];
let currentBenefit = 0;

function showBenefit(index) {
  currentBenefit = (index + benefitSlides.length) % benefitSlides.length;
  benefitSlides.forEach((slide, position) => {
    slide.hidden = position !== currentBenefit;
    benefitSelectors[position].setAttribute('aria-pressed', String(position === currentBenefit));
  });
}

benefitControls.querySelector('.benefit-prev').addEventListener('click', () => showBenefit(currentBenefit - 1));
benefitControls.querySelector('.benefit-next').addEventListener('click', () => showBenefit(currentBenefit + 1));
benefitSelectors.forEach((button, index) => button.addEventListener('click', () => showBenefit(index)));

showBenefit(0);
benefitControls.hidden = false;

const benefitPlayback = benefitControls.querySelector('.benefit-play');
const benefitRegion = benefits.querySelector('.benefits-slides');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let playingBenefits = !reducedMotion.matches;
let benefitTimer;

function scheduleBenefit() {
  clearTimeout(benefitTimer);
  benefitRegion.setAttribute('aria-live', playingBenefits ? 'off' : 'polite');
  benefitPlayback.textContent = playingBenefits ? 'Pausar' : 'Reproduzir';
  if (playingBenefits && !document.hidden) {
    benefitTimer = setTimeout(() => {
      showBenefit(currentBenefit + 1);
      scheduleBenefit();
    }, 5000);
  }
}

benefitPlayback.addEventListener('click', () => {
  playingBenefits = !playingBenefits;
  scheduleBenefit();
});

benefitControls.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button && button !== benefitPlayback) {
    playingBenefits = false;
    scheduleBenefit();
  }
});
reducedMotion.addEventListener('change', (event) => {
  if (event.matches) {
    playingBenefits = false;
    scheduleBenefit();
  }
});
document.addEventListener('visibilitychange', scheduleBenefit);
scheduleBenefit();
