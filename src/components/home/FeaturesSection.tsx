import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import productPhone from '@/assets/product-phone.webp';

const steps = [
  {
    title: 'Tell us your phone',
    description: 'Select the brand, model, and available case type so the order is made for the right device.',
  },
  {
    title: 'Upload your image',
    description: 'Use a high-resolution photo or artwork, then position the important details within the preview.',
  },
  {
    title: 'Review and order',
    description: 'Check your selections and preview before adding the personalised case to your cart.',
  },
];

export const FeaturesSection = () => {
  return (
    <section className="home-section home-process" aria-labelledby="process-heading">
      <div className="home-hero-shell">
        <div className="home-process-feature home-surface">
          <div className="home-process-photo">
            <img
              src={productPhone}
              alt="A black phone case with a full-colour portrait printed on the back"
              width={800}
              height={800}
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className="home-process-copy">
            <h2 id="process-heading" className="home-section-heading">
              From camera roll to case.
            </h2>

            <ol className="home-process-list">
              {steps.map((step, index) => (
                <li key={step.title}>
                  <span className="home-hero-step-number" aria-hidden="true">{index + 1}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>

            <Link to="/customize-phone-cover" className="home-section-button self-start">
              Start my design
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
