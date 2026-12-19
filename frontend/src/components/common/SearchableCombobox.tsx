import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

export interface ComboboxOption {
  id: string;
  label: string;
  searchText?: string;
  prefix?: string;
  subtitle?: string;
}

interface SearchableComboboxProps {
  id?: string;
  options: ComboboxOption[];
  value: string;
  onChange: (id: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

export function SearchableCombobox({
  id,
  options,
  value,
  onChange,
  placeholder = 'Type to search...',
  ariaLabel,
  className = '',
}: SearchableComboboxProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const listboxId = `${inputId}-listbox`;
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.id === value) ?? null,
    [options, value]
  );

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;

    const startsWithMatches: ComboboxOption[] = [];
    const containsMatches: ComboboxOption[] = [];

    for (const opt of options) {
      const labelLower = opt.label.toLowerCase();
      const idLower = opt.id.toLowerCase();
      const extraLower = (opt.searchText ?? '').toLowerCase();

      if (labelLower.startsWith(q) || idLower.startsWith(q)) {
        startsWithMatches.push(opt);
      } else if (
        labelLower.includes(q) ||
        idLower.includes(q) ||
        extraLower.includes(q)
      ) {
        containsMatches.push(opt);
      }
    }

    return [...startsWithMatches, ...containsMatches];
  }, [options, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const commitSelection = (opt: ComboboxOption) => {
    onChange(opt.id);
    setQuery('');
    setOpen(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setActiveIndex((idx) =>
        filteredOptions.length === 0 ? 0 : (idx + 1) % filteredOptions.length
      );
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setActiveIndex((idx) =>
        filteredOptions.length === 0
          ? 0
          : (idx - 1 + filteredOptions.length) % filteredOptions.length
      );
      return;
    }

    if (event.key === 'Enter') {
      if (open && filteredOptions[activeIndex]) {
        event.preventDefault();
        commitSelection(filteredOptions[activeIndex]);
      } else if (!open) {
        setOpen(true);
      }
      return;
    }

    if (event.key === 'Tab') {
      if (open && query.trim().length > 0 && filteredOptions[activeIndex]) {
        commitSelection(filteredOptions[activeIndex]);
      } else {
        setOpen(false);
        setQuery('');
      }
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      setQuery('');
      inputRef.current?.blur();
    }
  };

  const displayValue = open
    ? query
    : selectedOption
      ? `${selectedOption.prefix ? `${selectedOption.prefix} ` : ''}${selectedOption.label}`
      : '';

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-label={ariaLabel}
          value={displayValue}
          placeholder={selectedOption ? selectedOption.label : placeholder}
          onFocus={() => {
            setOpen(true);
            setQuery('');
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!open) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-8 pr-8 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 transition"
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label="Toggle options"
          onClick={() => {
            if (open) {
              setOpen(false);
              setQuery('');
            } else {
              setOpen(true);
              setQuery('');
              inputRef.current?.focus();
            }
          }}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        >
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute z-40 mt-1 max-h-56 w-full overflow-auto rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-1 shadow-lg"
        >
          {filteredOptions.length === 0 ? (
            <li className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
              No matching jurisdiction
            </li>
          ) : (
            filteredOptions.map((opt, idx) => {
              const isSelected = opt.id === value;
              const isActive = idx === activeIndex;
              return (
                <li
                  key={opt.id}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    commitSelection(opt);
                  }}
                  className={`flex items-center justify-between gap-2 px-3 py-2 text-xs cursor-pointer transition ${
                    isActive
                      ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-900 dark:text-indigo-100'
                      : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-2">
                    {opt.prefix && <span className="shrink-0">{opt.prefix}</span>}
                    <div className="min-w-0">
                      <div className="font-medium truncate">{opt.label}</div>
                      {opt.subtitle && (
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                          {opt.subtitle}
                        </div>
                      )}
                    </div>
                  </div>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 shrink-0 text-indigo-600 dark:text-indigo-300" />
                  )}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
