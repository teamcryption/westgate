// Repeated content of the home page (copy kept word-for-word from the legacy index.html).

export type Service = { title: string; text: string; image: string; alt: string };
export const SERVICES: Service[] = [
  {
    title: 'Hybrid Flooring Installation',
    text: 'Waterproof, scratch-resistant hybrid planks with the warmth of real timber — ideal for busy family homes, kitchens and pets.',
    image: '/assets/service-1.webp',
    alt: 'Bright living room with wide light-oak hybrid planks',
  },
  {
    title: 'Timber & Engineered Floors',
    text: 'Natural oak and engineered boards in classic, herringbone and chevron patterns, laid and finished to last generations.',
    image: '/assets/service-2.webp',
    alt: 'Dining room with herringbone engineered oak floor',
  },
  {
    title: 'Laminate Flooring',
    text: 'Hard-wearing, budget-friendly laminate in hundreds of realistic wood-look finishes for bedrooms and living spaces.',
    image: '/assets/service-3.webp',
    alt: 'Calm bedroom with warm wood-look laminate',
  },
  {
    title: 'Floor Preparation & Levelling',
    text: 'Subfloor repairs, grinding and self-levelling compound for a perfectly flat, quiet base before every installation.',
    image: '/assets/service-4.webp',
    alt: 'Installer tapping a hybrid plank into place over underlay',
  },
  {
    title: 'Stairs, Skirting & Finishing',
    text: 'Matching stair nosings, skirting boards and trims for a seamless, made-to-measure finish throughout your home.',
    image: '/assets/service-5.webp',
    alt: 'Staircase finished with matching oak treads and white balustrade',
  },
];

export type Feature = { icon: string; title: string; text: string };
export const FEATURES: Feature[] = [
  { icon: '/assets/icon-shield-check.svg', title: 'Licensed & insured', text: 'Qualified installers with full public liability cover on every job, big or small.' },
  { icon: '/assets/icon-layers-accent.svg', title: 'Premium materials', text: 'Hybrid, timber and laminate ranges from trusted brands, chosen for durability and looks.' },
  { icon: '/assets/icon-clock.svg', title: 'On time, every time', text: 'Clear schedules and daily updates — no disappearing trades and no surprise costs.' },
  { icon: '/assets/icon-award.svg', title: 'Up to 25-year warranty', text: 'Manufacturer warranties backed by our own written workmanship guarantee.' },
];

export type Project = { image: string; alt: string; tag: string; title: string; meta: string };
export const PROJECTS: Project[] = [
  { image: '/assets/insp-1.webp', alt: 'Light oak kitchen with stone island and timber stools', tag: 'Kitchen', title: 'Light Oak Kitchen & Living', meta: 'Residential · 86 m² hybrid · 2026' },
  { image: '/assets/insp-2.webp', alt: 'Family living room at sunset with warm oak floor', tag: 'Living Room', title: 'Sunset Family Living Room', meta: 'Residential · 120 m² hybrid · 2026' },
  { image: '/assets/insp-3.webp', alt: 'Boutique office reception with walnut hybrid floor', tag: 'Commercial', title: 'Boutique Office Reception', meta: 'Commercial · 64 m² walnut hybrid · 2025' },
  { image: '/assets/insp-4.webp', alt: 'Master bedroom with grey-wash oak floor', tag: 'Bedroom', title: 'Grey-Wash Oak Master Suite', meta: 'Residential · 38 m² hybrid · 2025' },
];

export type Review = { stars: number; quote: string; initials: string; name: string; role: string };
export const REVIEWS: Review[] = [
  {
    stars: 5,
    quote: '“Our new hybrid floors look incredible. The team was on time, kept the house spotless and the finish is flawless.”',
    initials: 'JT', name: 'Jessica T.', role: 'Homeowner · Living & dining',
  },
  {
    stars: 4,
    quote: '“They laid 140 m² of oak hybrid through our whole ground floor — dead level, tight joins and not a single squeak. Highly recommend.”',
    initials: 'DR', name: 'Daniel R.', role: 'Homeowner · Ground floor renovation',
  },
  {
    stars: 5,
    quote: '“Westgate handled the levelling, stairs and skirting in one go. Professional, tidy and genuinely great value for money.”',
    initials: 'PS', name: 'Priya S.', role: 'Homeowner · Stairs & hallway',
  },
];

export const FLOORING_TYPES = ['Hybrid flooring', 'Engineered timber', 'Herringbone', 'Laminate', 'Not sure yet'];
