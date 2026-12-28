import { useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';

export interface SearchableOption {
  value: string;
  label: string;
}

interface SearchableSelectProps {
  options: SearchableOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  disabled?: boolean;
  emptyText?: string;
  searchPlaceholder?: string;
  ariaLabel?: string;
}

export function SearchableSelect({
  options,
  value,
  onChange,
  placeholder,
  disabled = false,
  emptyText = 'No results found.',
  searchPlaceholder = 'Search…',
  ariaLabel,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  return (
    <Popover open={open} onOpenChange={(next) => !disabled && setOpen(next)}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={ariaLabel}
          aria-disabled={disabled}
          disabled={disabled}
          data-state={open ? 'open' : 'closed'}
          data-placeholder={!selected ? 'true' : 'false'}
          className={cn(
            'pc-select w-full',
            disabled && 'cursor-not-allowed',
          )}
          onClick={() => !disabled && setOpen((cur) => !cur)}
        >
          <span className="truncate">{selected?.label || placeholder}</span>
          <ChevronDown className="pc-select-chevron h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={6}
        className="pc-popover p-0"
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <Command className="pc-command" shouldFilter loop>
          <div className="pc-command-input-wrap">
            <Search className="h-4 w-4" aria-hidden="true" />
            <CommandInput
              placeholder={searchPlaceholder}
              className="pc-command-input"
              autoFocus
            />
          </div>
          <CommandList className="pc-command-list">
            <CommandEmpty className="pc-command-empty">{emptyText}</CommandEmpty>
            {options.map((option) => (
              <CommandItem
                key={option.value}
                value={option.label}
                onSelect={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className="pc-command-item"
                data-selected={option.value === value}
              >
                <span className="truncate">{option.label}</span>
                {option.value === value && <Check className="pc-check h-4 w-4" aria-hidden="true" />}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
