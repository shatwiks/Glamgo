const INTRO_KEY = 'glamgo-native-intro-v1';

const slides = [
  {
    label: 'At-home care',
    heading: 'Verified specialists <em>at your doorstep.</em>',
    description: 'Book beauty and grooming treatments with verified specialists in your city.',
    image: 'home-editorial.webp',
    alt: 'A specialist providing a facial at home',
  },
  {
    label: 'Salons & parlours',
    heading: 'Find a salon <em>near you.</em>',
    description: 'Explore local salons, compare services and book the time that suits you.',
    image: 'salon-editorial.webp',
    alt: 'Inside a warm, light-filled salon',
  },
  {
    label: 'Beauty shopping',
    heading: 'Your beauty shelf, <em>thoughtfully curated.</em>',
    description: 'Shop skincare, makeup and grooming essentials from the GlamGo store.',
    image: 'shop-editorial.webp',
    alt: 'Beauty products arranged on a stone shelf',
  },
];

export const lastMobileIntroStep = slides.length - 1;

export function hasCompletedMobileIntro() {
  try { return localStorage.getItem(INTRO_KEY) === '1'; } catch { return false; }
}

export function completeMobileIntro() {
  try { localStorage.setItem(INTRO_KEY, '1'); } catch {}
}

export function renderMobileIntro(step, icon) {
  const slide = slides[step];
  const isLast = step === lastMobileIntroStep;
  return `<main class="native-intro" aria-labelledby="native-intro-title">
    <header class="native-intro-top">
      <img src="./assets/glamgo-logo.png" alt="GlamGo">
      <button type="button" data-action="native-intro-finish">Skip</button>
    </header>
    <section class="native-intro-content">
      <img class="native-intro-photo" src="./assets/${slide.image}" alt="${slide.alt}">
      <p class="native-intro-label">${slide.label}</p>
      <h1 id="native-intro-title" tabindex="-1">${slide.heading}</h1>
      <p class="native-intro-description">${slide.description}</p>
    </section>
    <div class="native-intro-controls">
      <div class="native-intro-progress" role="img" aria-label="Step ${step + 1} of ${slides.length}">
        ${slides.map((_, index) => `<span${index === step ? ' class="active"' : ''}></span>`).join('')}
      </div>
      ${step ? '<button type="button" data-action="native-intro-back">Back</button>' : ''}
      <button class="native-intro-primary" type="button" data-action="${isLast ? 'native-intro-location' : 'native-intro-next'}">
        ${isLast ? 'Choose location' : 'Next'} ${icon('arrow', 18)}
      </button>
    </div>
  </main>`;
}
