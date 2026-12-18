import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { ArrowRight } from './Icons';
import { Reveal, type RevealDirection } from './Reveal';

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: string;
  action?: { label: string; to: string };
  align?: 'left' | 'center';
  direction?: RevealDirection;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  action,
  align = 'left',
  direction = 'left',
}: SectionHeadingProps) {
  return (
    <Reveal
      className={`section-heading ${align === 'center' ? 'section-heading--center' : ''}`}
      direction={direction}
      distance={46}
    >
      <div className="section-heading__text">
        {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
        <h2>{title}</h2>
        {subtitle ? <p className="section-heading__subtitle">{subtitle}</p> : null}
      </div>
      {action ? (
        <Link className="section-heading__action" to={action.to}>
          {action.label}
          <ArrowRight size={17} />
        </Link>
      ) : null}
    </Reveal>
  );
}
