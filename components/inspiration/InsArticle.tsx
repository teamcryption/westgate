/** The story itself: lead, sections, photos, owner quote, styling tips, closing, filed-under tags. */
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Split } from '@/components/motion/Split';
import { vars } from '@/lib/utils';
import { FEATURED, FILED_UNDER } from './data';
import { FeaturedColour } from './FeaturedColour';
import { ShareLinks } from './ShareLinks';

const OakLink = () => <Link className="ins-link" href={FEATURED.href}>{FEATURED.name}</Link>;

type Tip = { title: string; d: string; body: ReactNode };
const TIPS: Tip[] = [
  { title: 'Pair it with warm whites', d: '0s', body: <>Creamy cabinetry and off-white walls let the <span className="ins-d">oak </span>grain do the talking.</> },
  { title: 'Add one darker accent', d: '.08s', body: <>A walnut stool or black tapware stops <span className="ins-d">a light scheme from feeling</span><span className="ins-m">the scheme feeling</span> washed out.</> },
  { title: 'Lay boards towards the light', d: '.16s', body: <><span className="ins-d">Running planks towards your main window makes</span><span className="ins-m">Planks running towards your main window make</span> the room feel longer.</> },
  { title: 'Order 10% extra', d: '.24s', body: <>Allow for cuts <span className="ins-d">and offcuts, especially </span>around islands and pantry corners.</> },
];

export function InsArticle() {
  return (
    <article className="ins-article">
      <p className="ins-lead" data-reveal="">When this family opened up their kitchen and living room, they wanted one floor that felt calm and light, and could take muddy boots, dropped plates and a dog that never walks anywhere.</p>

      <div className="ins-section" id="light">
        <Split as="h2" className="ins-h2" mode="words">Start with the light</Split>
        <p className="ins-p" data-reveal="" style={vars({ '--d': '.15s' })}>
          <span className="ins-d">The room gets morning sun through a wall of glass, so the brief was simple: keep it bright and keep it warm. <OakLink /> sits right in that sweet spot. It is pale enough to bounce light around the room, with enough honey in the grain to stop white cabinetry feeling cold.</span>
          <span className="ins-m">The room gets morning sun through a wall of glass, so the brief was simple: keep it bright and keep it warm. <OakLink /> is pale enough to bounce light around, with enough honey in the grain to stop white cabinetry feeling cold.</span>
        </p>
        <p className="ins-p" data-reveal="" style={vars({ '--d': '.2s' })}>
          <span className="ins-d">Because it is a 9mm SPC hybrid, every plank is 100% waterproof. A spill at the sink or a leaking dishwasher is a wipe-up, not a worry.</span>
          <span className="ins-m">Every plank is 100% waterproof, so a spill at the sink is a wipe-up, not a worry.</span>
        </p>
      </div>

      <figure className="ins-figure">
        <div className="ins-pair">
          <div className="ins-img ins-img--pair" data-reveal="up-md"><img src="/assets/article-breakfast-nook.webp" alt="Breakfast nook with a timber table and green bench seat by the window" loading="lazy" decoding="async" /></div>
          <div className="ins-img ins-img--pair" data-reveal="up-md" style={vars({ '--d': '.1s' })}><img src="/assets/article-oak-grain.webp" alt="Close-up of Light Natural Oak grain with soft knots" loading="lazy" decoding="async" /></div>
        </div>
        <figcaption className="ins-caption">
          <span className="ins-d">Left: the breakfast nook by the window. Right: the oak grain up close, with soft knots and no obvious repeat.</span>
          <span className="ins-m">The breakfast nook, and the oak grain up close.</span>
        </figcaption>
      </figure>

      <div className="ins-section" id="zones">
        <Split as="h2" className="ins-h2" mode="words">One floor, two zones</Split>
        <p className="ins-p ins-d" data-reveal="" style={vars({ '--d': '.15s' })}>Running the same plank from the kitchen into the living room makes the whole space feel bigger. The 1500 × 228 mm boards were laid lengthways towards the garden doors, which pulls your eye through the room.</p>
        <p className="ins-p ins-d" data-reveal="" style={vars({ '--d': '.2s' })}>There are no thresholds or trims between the zones, just one continuous floor from the pantry to the couch.</p>
        <p className="ins-p ins-m" data-reveal="" style={vars({ '--d': '.15s' })}>Running the same plank from the kitchen into the living room makes the whole space feel bigger. Boards run lengthways towards the garden doors, with no thresholds or trims between zones.</p>
      </div>

      <figure className="ins-quote" id="owners" data-reveal="up-md">
        <span className="ins-quote__bar" aria-hidden="true" />
        <div className="ins-quote__body">
          <blockquote>
            <span className="ins-d">“We wanted the kitchen to feel like part of the living room, not a separate job. Now it is one big, calm space, and nobody panics when the juice goes over.”</span>
            <span className="ins-m">“Now it is one big, calm space, and nobody panics when the juice goes over.”</span>
          </blockquote>
          <figcaption>Homeowner, Brighton VIC</figcaption>
        </div>
      </figure>

      <figure className="ins-figure">
        <div className="ins-img ins-img--full" data-reveal="up-md"><img src="/assets/article-dining.webp" alt="Dining area with a dark timber table and upholstered chairs on light oak flooring" loading="lazy" decoding="async" /></div>
        <figcaption className="ins-caption">The dining end of the room, in the same Light Natural Oak.</figcaption>
      </figure>

      <div className="ins-section ins-tips" id="tips">
        <Split as="h2" className="ins-h2" mode="words">Styling tips for a light oak kitchen</Split>
        {TIPS.map((tip) => (
          <div key={tip.title} className="ins-tip" data-reveal="up-md" style={vars({ '--d': tip.d })}>
            <span className="ins-tip__icon"><img src="/assets/article-check.svg" alt="" /></span>
            <div><p className="t-strong">{tip.title}</p><p className="t-body-s c-secondary">{tip.body}</p></div>
          </div>
        ))}
      </div>

      <p className="ins-p ins-closing" data-reveal="">Want a similar look? Add <OakLink /> to a quote request and we will work out exactly how many cartons your space needs, with pricing sent straight to you.</p>

      {/* featured colour, inline version for tablet / mobile */}
      <FeaturedColour inline />

      <hr className="ins-divider" />
      <div className="ins-filed" data-reveal="">
        <span className="ins-filed__label">Filed under</span>
        {FILED_UNDER.map((t) => <Link key={t} className="ins-tag" href="/#inspirations">{t}</Link>)}
      </div>
      <ShareLinks inline />
    </article>
  );
}
