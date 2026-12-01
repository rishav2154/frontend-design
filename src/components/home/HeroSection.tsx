import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const steps = [
  'Pick your phone model',
  'Upload and position your photo',
  'Preview, approve, order',
];

export const PhoneCaseIllustration = () => (
  <>
    <div className="home-hero-hexagons" aria-hidden="true">
      <span /><span /><span /><span />
    </div>
    <div className="home-hero-phone" role="img" aria-label="Illustrated phone case with a portrait printed on the back">
      <div className="home-hero-phone-pattern" aria-hidden="true">
        <span /><span /><span />
      </div>
      <span className="home-hero-portrait" aria-hidden="true" />
      <span className="home-hero-camera" aria-hidden="true" />
    </div>
  </>
);

export const HeroSection = () => (
  <section className="home-hero" aria-labelledby="hero-heading">
    <div className="home-hero-shell">
      <div className="home-hero-layout">
        <div className="home-hero-copy">
          <p className="home-hero-label">Custom cases · made to order</p>
          <h1 id="hero-heading" className="home-hero-heading">
            <span>Your favourite</span>{' '}
            <span>photo,</span>{' '}
            <span><mark>on your case.</mark></span>
          </h1>
          <p className="home-hero-description">
            Choose your phone, drop in a picture, and see a live preview before you order.
          </p>
          <div className="home-hero-actions">
            <Link to="/customize-phone-cover" className="home-hero-primary">
              Design my case
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link to="/shop?category=phone-cover" className="home-hero-secondary">
              Shop cases
            </Link>
          </div>
        </div>

        <div className="home-hero-art">
          <PhoneCaseIllustration />
          <Link to="/customize-phone-cover" className="home-hero-preview">
            <strong>Live preview</strong>
            <span>See it before you buy</span>
          </Link>
        </div>
      </div>

      <ol className="home-hero-steps" aria-label="How to design your case" role="list">
        {steps.map((step, index) => (
          <li key={step}>
            <span className="home-hero-step-number" aria-hidden="true">{index + 1}</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </div>
  </section>
);
