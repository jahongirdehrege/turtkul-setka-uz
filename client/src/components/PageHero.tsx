import type { ReactNode } from 'react';
import { Breadcrumb, type Crumb } from './Breadcrumb';
import { Reveal } from './Reveal';

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  subtitle?: string;
  crumbs?: Crumb[];
  aside?: ReactNode;
  children?: ReactNode;
}

export function PageHero({ eyebrow, title, subtitle, crumbs, aside, children }: PageHeroProps) {
  return (
    <section className="page-hero">
      <div className="page-hero__ambient" aria-hidden="true" />
      <div className="container">
        {crumbs?.length ? <Breadcrumb items={crumbs} /> : null}
        <div className={`page-hero__inner ${aside ? 'page-hero__inner--split' : ''}`}>
          <Reveal className="page-hero__text" direction="left" distance={72}>
            <span className="eyebrow">{eyebrow}</span>
            <h1>{title}</h1>
            {subtitle ? <p className="page-hero__subtitle">{subtitle}</p> : null}
            {children}
          </Reveal>
          {aside ? (
            <Reveal delay={0.12} className="page-hero__aside" direction="right" distance={72}>
              {aside}
            </Reveal>
          ) : null}
        </div>
      </div>
      <div className="page-hero__mesh" aria-hidden="true" />
    </section>
  );
}
