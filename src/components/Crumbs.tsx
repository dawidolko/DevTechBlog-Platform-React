/* The way from the home page to the present one. */
import { Icon } from './ui/Icon';

export function Crumbs({ items, here }: { items: [name: string, path: string][]; here?: string }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        {([['Home', '/'], ...items] as [string, string][]).map(([name, path], index) => <li key={path}>{index > 0 && <Icon name="chevronRight" size={14} />}<a href={path}>{name}</a></li>)}
        {here && <li><Icon name="chevronRight" size={14} /><span aria-current="page">{here}</span></li>}
      </ol>
    </nav>
  );
}
