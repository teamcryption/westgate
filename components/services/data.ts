import type { Copy } from '@/components/about/DeviceText';
import { QUOTE_HREF } from '@/lib/site';

export type Offer = {
  id: string;
  num: string;
  title: string;
  image: { src: string; alt: string };
  desc: Copy;
  points: Copy[];
  cta: { href: string; label: string; className?: string };
  reverse?: boolean;
};

export const OFFERS: Offer[] = [
  {
    id: 'supply',
    num: '(01)',
    title: 'Supply only',
    image: { src: '/assets/services-offer-supply.webp', alt: 'Kitchen and dining area with a honey-toned oak floor' },
    desc: {
      d: 'For homeowners, builders, renovators and installers who prefer to lay the floor themselves. Tell us the room, the subfloor and your budget, and we will help you choose the right board from our engineered timber, herringbone, laminate and hybrid ranges — then supply the flooring with the trims and accessories to match, so you are not short of anything on install day.',
      m: 'For homeowners, builders, renovators and installers who prefer to lay the floor themselves. We help you choose the right board and supply it with the trims and accessories to match.',
    },
    points: ['Help choosing the right board', 'Matching trims & accessories', 'Accurate box quantities'],
    cta: { href: QUOTE_HREF, label: 'Get a supply quote', className: 'btn--outline' },
  },
  {
    id: 'install',
    num: '(02)',
    title: 'Supply & professional installation',
    image: { src: '/assets/service-4.webp', alt: 'Installer tapping a hybrid plank into place with a rubber mallet' },
    desc: {
      d: 'Prefer to hand it over? Our installation team takes the job from measure to final clean, working to the same standard on a single room as on a full house. You get one point of contact, a clear start date, and floors laid level, tight and square — checked with you before we pack up.',
      m: 'Our installation team takes the job from measure to final clean — one point of contact, a clear start date, and floors laid level, tight and square.',
    },
    points: [
      'Measure & subfloor check',
      'One point of contact, clear start date',
      { d: 'Level, tight & square — final walkthrough', m: 'Final walkthrough before we pack up' },
    ],
    cta: { href: QUOTE_HREF, label: 'Book a measure & quote' },
    reverse: true,
  },
  {
    id: 'trade',
    num: '(03)',
    title: 'Trade supply',
    image: { src: '/assets/services-offer-trade.webp', alt: 'Commercial café fit-out with a warm timber-look floor' },
    desc: {
      d: 'For installers, builders and renovators who need the same board across multiple jobs. We work with trade customers on consistent pricing, clear lead times and straight answers on what is in stock and what is not, so you can quote your client with confidence.',
      m: 'For installers, builders and renovators who need the same board across multiple jobs — consistent pricing, clear lead times and straight answers on stock.',
    },
    points: ['Consistent trade pricing', 'Clear lead times', 'Straight answers on stock'],
    cta: { href: '/contact', label: 'Open a trade account', className: 'btn--outline' },
  },
];

export type FaqEntry = { q: Copy; a: Copy };
export const FAQS: FaqEntry[] = [
  {
    q: 'Do you offer supply only?',
    a: {
      d: 'Yes. We supply flooring with matching trims and accessories for homeowners, builders, renovators and installers who prefer to lay the floor themselves.',
      m: 'Yes. We supply flooring with matching trims and accessories for anyone who prefers to lay the floor themselves.',
    },
  },
  {
    q: 'Is 7mm hybrid thick enough?',
    a: 'Yes. Our 7mm floors have a rigid 5mm waterproof SPC core with a pre-attached 2mm IXPE acoustic underlay. They are stable over large open-plan areas, quiet and comfortable underfoot, and suit almost every room and budget. If you would like a thicker board, we also offer a 9mm range.',
  },
  {
    q: { d: 'Can hybrid flooring go in kitchens and bathrooms?', m: 'Can hybrid go in kitchens and bathrooms?' },
    a: 'Yes. Our hybrid boards are fully waterproof, so they handle kitchens, laundries and bathrooms. We leave the right expansion gaps and seal wet-area edges so the floor stays stable.',
  },
  {
    q: { d: 'How do I work out how much flooring I need?', m: 'How much flooring do I need?' },
    a: 'Multiply the length and width of each room to get square metres, then add 5–10% for offcuts. Send us your measurements and we’ll confirm the exact number of boxes — or book a measure and we’ll do it for you.',
  },
  {
    q: 'Do you work with trade customers?',
    a: 'Yes. We work with installers, builders and renovators on consistent trade pricing, clear lead times and straight answers on stock. Get in touch to open a trade account.',
  },
];
