"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

export type SkillsCategoryOption = {
  key: string;
  label: string;
};

type Props = {
  options: SkillsCategoryOption[];
  value: string;
  onChange: (key: string) => void;
  categoryLabel: string;
  labelledBy?: string;
};

export function SkillsCategoryDropdown({
  options,
  value,
  onChange,
  categoryLabel,
  labelledBy,
}: Props) {
  const autoId = useId();
  const triggerId = `${autoId}-trigger`;
  const listboxId = `${autoId}-listbox`;
  const rootRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.findIndex((o) => o.key === value)),
  );

  const selected =
    options.find((option) => option.key === value) ?? options[0];
  const displayLabel = selected?.label ?? "";

  const close = useCallback(() => setOpen(false), []);

  const selectIndex = useCallback(
    (index: number) => {
      const option = options[index];
      if (!option) {
        return;
      }
      onChange(option.key);
      setActiveIndex(index);
      close();
    },
    [close, onChange, options],
  );

  useEffect(() => {
    const onDocPointer = (event: PointerEvent) => {
      const root = rootRef.current;
      if (!root || root.contains(event.target as Node)) {
        return;
      }
      close();
    };

    const onDocKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
      }
    };

    if (open) {
      document.addEventListener("pointerdown", onDocPointer);
      document.addEventListener("keydown", onDocKey);
    }

    return () => {
      document.removeEventListener("pointerdown", onDocPointer);
      document.removeEventListener("keydown", onDocKey);
    };
  }, [close, open]);

  useEffect(() => {
    const index = options.findIndex((o) => o.key === value);
    if (index >= 0) {
      setActiveIndex(index);
    }
  }, [options, value]);

  useEffect(() => {
    if (open) {
      optionRefs.current[activeIndex]?.focus();
    }
  }, [activeIndex, open]);

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
      case "Enter":
      case " ":
        event.preventDefault();
        setOpen(true);
        break;
      default:
        break;
    }
  };

  const onListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((current) =>
          current < options.length - 1 ? current + 1 : 0,
        );
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((current) =>
          current > 0 ? current - 1 : options.length - 1,
        );
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(options.length - 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        selectIndex(activeIndex);
        break;
      case "Escape":
        event.preventDefault();
        close();
        break;
      case "Tab":
        close();
        break;
      default:
        break;
    }
  };

  return (
    <div
      ref={rootRef}
      className={
        open
          ? "skills-category-dropdown skills-category-dropdown--open"
          : "skills-category-dropdown"
      }
    >
      <span id={`${autoId}-label`} className="skills-card__filter-label">
        {categoryLabel}
      </span>
      <button
        type="button"
        id={triggerId}
        className="skills-category-dropdown__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-labelledby={
          labelledBy
            ? `${labelledBy} ${autoId}-label`
            : `${autoId}-label`
        }
        onClick={() => setOpen((current) => !current)}
        onKeyDown={onTriggerKeyDown}
      >
        <span className="skills-category-dropdown__value">{displayLabel}</span>
        <span className="skills-category-dropdown__chev" aria-hidden="true" />
      </button>

      <div
        id={listboxId}
        className="skills-category-dropdown__panel"
        role="listbox"
        aria-labelledby={`${autoId}-label`}
        aria-activedescendant={
          open ? `${listboxId}-opt-${activeIndex}` : undefined
        }
        aria-hidden={!open}
        onKeyDown={onListKeyDown}
      >
        <ul className="skills-category-dropdown__list">
          {options.map((option, index) => {
            const selectedOption = option.key === value;
            const active = index === activeIndex;

            return (
              <li key={option.key} className="skills-category-dropdown__item">
                <button
                  type="button"
                  id={`${listboxId}-opt-${index}`}
                  ref={(node) => {
                    optionRefs.current[index] = node;
                  }}
                  role="option"
                  aria-selected={selectedOption}
                  tabIndex={open && active ? 0 : -1}
                  className={
                    selectedOption
                      ? "skills-category-dropdown__option skills-category-dropdown__option--selected"
                      : "skills-category-dropdown__option"
                  }
                  onClick={() => selectIndex(index)}
                  onMouseEnter={() => setActiveIndex(index)}
                >
                  <span className="skills-category-dropdown__option-text">
                    {option.label}
                  </span>
                  {selectedOption ? (
                    <span
                      className="skills-category-dropdown__check"
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}