/* A select with its own list: a button that names the choice and a popup that can be used with the arrows, Home, End and letters. */
import { useEffect, useId, useState } from 'react';
import { Icon } from './Icon';
import { usePopup } from './usePopup';

export function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
  const { anchor, popup, open, setOpen } = usePopup<HTMLButtonElement, HTMLUListElement>();
  const [active, setActive] = useState(0);
  const id = useId();
  const current = options.findIndex((option) => option.value === value);

  useEffect(() => { if (open) popup.current?.focus(); }, [open, popup]);
  const show = () => { setActive(Math.max(0, current)); setOpen(true); };
  const choose = (index: number) => { onChange(options[index].value); setOpen(false); anchor.current?.focus(); };

  const onKey = (event: React.KeyboardEvent) => {
    const last = options.length - 1;
    const next = { ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last }[event.key];
    if (next !== undefined) { event.preventDefault(); setActive(next); return; }
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(active); return; }
    if (event.key === 'Tab') { setOpen(false); return; }
    const letter = options.findIndex((option) => option.label.toLowerCase().startsWith(event.key.toLowerCase()));
    if (letter >= 0) setActive(letter);
  };

  return (
    <div className="select">
      <span className="selectlabel" id={`${id}-label`}>{label}</span>
      <button ref={anchor} type="button" className="btn line s40 selectbutton" aria-haspopup="listbox" aria-expanded={open} aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(event) => { if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); show(); } }}>
        <span id={`${id}-value`}>{options[current]?.label}</span><Icon name="chevronDown" size={16} />
      </button>
      <ul ref={popup} popover="manual" className="pop" role="listbox" tabIndex={-1} aria-labelledby={`${id}-label`} aria-activedescendant={open ? `${id}-${active}` : undefined} onKeyDown={onKey}>
        {options.map((option, index) => (
          <li key={option.value} id={`${id}-${index}`} role="option" aria-selected={index === current} className={`opt${index === active ? ' active' : ''}`} onPointerMove={() => setActive(index)} onClick={() => choose(index)}>
            <span>{option.label}</span>{index === current && <Icon name="check" size={18} />}
          </li>
        ))}
      </ul>
    </div>
  );
}
