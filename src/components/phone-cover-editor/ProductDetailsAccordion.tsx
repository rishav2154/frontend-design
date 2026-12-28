import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface ProductDetailsAccordionProps {
  description: string;
  highlights: string[];
  details?: { label: string; value: string }[];
}

export function ProductDetailsAccordion({
  description,
  highlights,
  details,
}: ProductDetailsAccordionProps) {
  const [open, setOpen] = useState(false);
  const hasContent = Boolean(description.trim() || highlights.length || details?.length);

  if (!hasContent) return null;

  return (
    <div className={`pc-accordion ${open ? 'is-open' : ''}`}>
      <h2 className="pc-box-title">
        <button
          type="button"
          className="pc-accordion-trigger"
          aria-expanded={open}
          onClick={() => setOpen((cur) => !cur)}
        >
          <span>About this cover</span>
          <ChevronDown className="pc-accordion-chevron h-4 w-4" aria-hidden="true" />
        </button>
      </h2>
      <div className="pc-accordion-content" data-state={open ? 'open' : 'closed'}>
        <div className="pc-accordion-body">
          {description.trim() && <p>{description.trim()}</p>}
          {highlights.length > 0 && (
            <ul aria-label="Design highlights">
              {highlights.map((item, index) => (
                <li key={index}>
                  <span className="pc-diamond" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
          {details && details.length > 0 && (
            <ul aria-label="Product details" style={{ marginTop: '0.6rem' }}>
              {details.map((detail, index) => (
                <li key={index}>
                  <span className="pc-diamond" aria-hidden="true" />
                  <span><strong style={{ color: 'var(--pc-ink)' }}>{detail.label}:</strong> {detail.value}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
