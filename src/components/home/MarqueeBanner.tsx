import { Check, Image, ShieldCheck, Smartphone } from 'lucide-react';

const promises = [
  {
    icon: Smartphone,
    title: 'Exact model first',
    description: 'Choose the phone and finish before ordering.',
  },
  {
    icon: Image,
    title: 'Your image, your way',
    description: 'Upload a photo and see it in the preview.',
  },
  {
    icon: Check,
    title: 'Review every detail',
    description: 'Keep choices visible before adding to cart.',
  },
  {
    icon: ShieldCheck,
    title: 'Protected checkout',
    description: 'Complete the order through secure checkout.',
  },
];

export const MarqueeBanner = () => {
  return (
    <section className="home-assurance" aria-label="How ordering works">
      <div className="home-hero-shell">
        <ul className="home-assurance-list home-surface">
          {promises.map((item) => (
            <li key={item.title} className="home-assurance-item">
              <span className="home-feature-icon">
                <item.icon className="h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <div>
                <p className="home-assurance-title">{item.title}</p>
                <p className="home-assurance-description">{item.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
