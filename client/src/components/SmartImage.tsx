import { useState } from 'react';
import { assetUrl } from '../services/api';

interface SmartImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  eager?: boolean;
  sizes?: string;
}

export function SmartImage({ src, alt, className = '', eager = false, sizes }: SmartImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  // React 18 passes unknown lowercase attributes straight to the DOM.
  const priorityAttr = { fetchpriority: eager ? 'high' : 'auto' };

  return (
    <div className={`smart-img ${loaded ? 'is-loaded' : ''} ${className}`}>
      {!loaded ? <span className="smart-img__skeleton" aria-hidden="true" /> : null}
      <img
        src={failed ? '/images/placeholder.svg' : assetUrl(src)}
        alt={alt}
        sizes={sizes}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        {...priorityAttr}
        onLoad={() => setLoaded(true)}
        onError={() => {
          setFailed(true);
          setLoaded(true);
        }}
      />
    </div>
  );
}
