import { Link } from 'react-router-dom';
import { ChevronRight } from './Icons';

export interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      {items.map((item, index) => (
        <span className="breadcrumb__item" key={`${item.label}-${index}`}>
          {item.to ? (
            <Link to={item.to}>{item.label}</Link>
          ) : (
            <span aria-current={index === items.length - 1 ? 'page' : undefined}>{item.label}</span>
          )}
          {index < items.length - 1 ? <ChevronRight size={13} className="breadcrumb__sep" /> : null}
        </span>
      ))}
    </nav>
  );
}
