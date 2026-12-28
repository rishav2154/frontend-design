import { Check } from 'lucide-react';
import type { PhoneCoverType } from '@/lib/phoneCoverCatalog';

interface CaseTypeSelectorProps {
  coverTypes: PhoneCoverType[];
  selectedCoverType: string;
  onSelect: (value: string) => void;
  productPrice: number;
  disabled?: boolean;
  selectedModelName?: string;
}

export function CaseTypeSelector({
  coverTypes,
  selectedCoverType,
  onSelect,
  disabled,
}: CaseTypeSelectorProps) {
  return (
    <section
      className={`pc-box ${disabled ? 'opacity-50 pointer-events-none' : ''}`}
      aria-labelledby="case-type-heading"
    >
      <div className="pc-box-header">
        <span className="pc-box-number" aria-hidden="true">2</span>
        <div>
          <h2 id="case-type-heading" className="pc-box-title">Case type</h2>
          <p className="pc-box-sub">Availability can differ by phone model.</p>
        </div>
      </div>

      {coverTypes.length === 0 ? (
        <p className="pc-box-sub">Select a phone model to load its case type.</p>
      ) : (
        <div className="pc-case-list" role="radiogroup" aria-label="Case type">
          {coverTypes.map((cover) => {
            const isSelected = cover.id === selectedCoverType;
            return (
              <button
                key={cover.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`pc-case ${isSelected ? 'is-selected' : ''}`}
                onClick={() => onSelect(cover.id)}
              >
                <span className="pc-case-swatch" aria-hidden="true" />
                <span className="pc-case-body">
                  <span className="pc-case-name">{cover.name}</span>
                  {cover.description && (
                    <span className="pc-case-desc line-clamp-1">{cover.description}</span>
                  )}
                </span>
                {typeof cover.price === 'number' && (
                  <span className="pc-case-price">₹{cover.price.toFixed(0)}</span>
                )}
                <span className={`pc-case-check ${isSelected ? '' : ''}`} aria-hidden="true">
                  <Check className="h-3.5 w-3.5" />
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
