/* Buttons and links that look like buttons: one set of looks and four heights. */
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { Icon, type IconName } from './Icon';

type Look = 'main' | 'line' | 'quiet';
type Size = 32 | 36 | 40 | 44;
interface Shared { look?: Look; size?: Size; icon?: IconName; after?: IconName; children?: ReactNode; className?: string }

const classes = (look: Look, size: Size, className = '') => `btn ${look} s${size} ${className}`.trim();
const inside = (icon: IconName | undefined, after: IconName | undefined, children: ReactNode) => (
  <>{icon && <Icon name={icon} size={18} />}{children && <span>{children}</span>}{after && <Icon name={after} size={18} />}</>
);

export function Button({ look = 'line', size = 40, icon, after, children, className, ...rest }: Shared & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={classes(look, size, className)} {...rest}>{inside(icon, after, children)}</button>;
}

export function LinkButton({ look = 'line', size = 40, icon, after, children, className, ...rest }: Shared & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={classes(look, size, className)} {...rest}>{inside(icon, after, children)}</a>;
}

/** A square button with an icon. Its name is shown as a tooltip on hover and focus. */
export function IconButton({ icon, label, look = 'quiet', size = 40, tip = true, className = '', ref, ...rest }: { icon: IconName; label: string; look?: Look; size?: Size; tip?: boolean; ref?: Ref<HTMLButtonElement> } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button ref={ref} type="button" className={classes(look, size, `only ${className}`)} aria-label={label} data-tip={tip ? label : undefined} {...rest}><Icon name={icon} size={20} /></button>;
}
