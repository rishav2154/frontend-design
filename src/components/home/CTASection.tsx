import { ArrowRight, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PhoneCaseIllustration } from '@/components/home/HeroSection';

const whatsappHref =
  'https://wa.me/917827525257?text=Hi%20The%20Design%20Hive%2C%20I%20would%20like%20help%20choosing%20a%20personalised%20product.';

export const CTASection = () => (
  <section className="home-section home-final-cta" aria-labelledby="home-final-heading">
    <div className="home-hero-shell">
      <div className="home-final-panel home-surface">
        <div>
          <h2 id="home-final-heading" className="home-section-heading">Make something only you could.</h2>
          <p className="home-section-intro">Start with a photo you love, or find another gift to personalise.</p>
          <div className="home-section-actions mt-6">
            <Link to="/customize-phone-cover" className="home-section-button">
              Design my case <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/shop" className="home-section-link">Shop all products</Link>
            <a href={whatsappHref} target="_blank" rel="noreferrer" className="home-section-link">
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> Ask for help
            </a>
          </div>
        </div>
        <div className="home-final-art" aria-hidden="true">
          <PhoneCaseIllustration />
        </div>
      </div>
    </div>
  </section>
);
