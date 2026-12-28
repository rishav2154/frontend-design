import { ArrowLeft, Check } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ConfigurationProgressProps {
  backHref: string;
}

export function ConfigurationProgress({ backHref }: ConfigurationProgressProps) {
  return (
    <div className="grid items-center gap-2 py-4 sm:grid-cols-[1fr_auto] sm:gap-4">
      <Link
        to={backHref}
        className="inline-flex min-h-11 w-fit items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Change cover
      </Link>

      <ol aria-label="Checkout progress" className="relative isolate grid grid-cols-3 text-center text-xs sm:w-[320px] lg:w-96">
        <li className="text-muted-foreground after:absolute after:left-[16.67%] after:right-1/2 after:top-3.5 after:-z-10 after:h-0.5 after:bg-gold">
          <span className="mx-auto mb-1.5 grid h-7 w-7 place-items-center rounded-full bg-foreground text-background">
            <Check className="h-4 w-4" aria-hidden="true" />
          </span>
          Cover chosen
        </li>
        <li aria-current="step" className="font-semibold after:absolute after:left-1/2 after:right-[16.67%] after:top-3.5 after:-z-10 after:h-0.5 after:bg-border/60">
          <span className="mx-auto mb-1.5 grid h-7 w-7 place-items-center rounded-full bg-gold font-bold text-[hsl(var(--palette-ink))]">2</span>
          Select device
        </li>
        <li className="text-muted-foreground">
          <span className="mx-auto mb-1.5 grid h-7 w-7 place-items-center rounded-full border bg-background">3</span>
          Add to cart
        </li>
      </ol>
    </div>
  );
}
