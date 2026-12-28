import { FileText } from 'lucide-react';

interface OrderNotesProps {
  value: string;
  onChange: (value: string) => void;
  stepNumber: number;
}

const MAX_CHARS = 500;

export function OrderNotes({ value, onChange, stepNumber }: OrderNotesProps) {
  return (
    <section className="pc-box" aria-labelledby="order-notes-heading">
      <div className="pc-box-header">
        <span className="pc-box-number" aria-hidden="true">{stepNumber}</span>
        <div>
          <h2 id="order-notes-heading" className="pc-box-title">
            Order notes <span className="font-normal text-[var(--pc-copy)]">(optional)</span>
          </h2>
          <p className="pc-box-sub">Add placement or printing instructions for our team.</p>
        </div>
      </div>

      <textarea
        className="pc-textarea"
        placeholder="For example: keep faces centered and avoid cropping the top edge."
        value={value}
        maxLength={MAX_CHARS}
        onChange={(event) => onChange(event.target.value.slice(0, MAX_CHARS))}
        aria-label="Order notes"
      />
      <div className="pc-notes-meta">
        <span className="pc-notes-meta-left">
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          Shared with production
        </span>
        <span aria-live="polite">{value.length}/{MAX_CHARS}</span>
      </div>
    </section>
  );
}
