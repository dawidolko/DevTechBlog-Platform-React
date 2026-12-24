/* A window over the page, built on the native dialog element: the focus stays inside and Escape closes it. `sheet` fills the screen of a phone. */
import { useEffect, useRef, type ReactNode } from 'react';

export function Dialog({ open, onClose, label, children, className = '' }: { open: boolean; onClose: () => void; label: string; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    document.documentElement.classList.toggle('locked', open);
    return () => document.documentElement.classList.remove('locked');
  }, [open]);
  return (
    <dialog ref={ref} className={`dlg ${className}`} aria-label={label} onClose={onClose} onClick={(event) => { if (event.target === ref.current) onClose(); }}>
      {open && children}
    </dialog>
  );
}
