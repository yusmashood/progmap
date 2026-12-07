import React, { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';

export interface EditorialImageAttribution {
  photographer: string;
  licenceShortName: string;
  licenceUrl: string;
  sourceRepository: string;
  originalPageUrl: string;
  nonAffiliationNote?: string;
}

interface EditorialImageProps {
  src: string;
  alt: string;
  caption?: string;
  attribution?: EditorialImageAttribution;
  isNeutralPlaceholder?: boolean;
  placeholderLabel?: string;
  className?: string;
  aspectClassName?: string;
  loading?: 'eager' | 'lazy';
  objectPositionClassName?: string;
}

export const EditorialImage: React.FC<EditorialImageProps> = ({
  src,
  alt,
  caption,
  attribution,
  isNeutralPlaceholder = false,
  placeholderLabel,
  className = '',
  aspectClassName = 'aspect-video',
  loading = 'lazy',
  objectPositionClassName = 'object-center',
}) => {
  const [hasError, setHasError] = useState(false);

  // Reset fallback state whenever the image source changes (e.g., category navigation)
  useEffect(() => {
    setHasError(false);
  }, [src]);

  const showPlaceholder = isNeutralPlaceholder || hasError || !src;

  return (
    <figure className={`flex min-h-0 flex-col ${className}`}>
      <div
        className={`relative w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100 ${aspectClassName}`}
      >
        {!showPlaceholder ? (
          <img
            key={src}
            src={src}
            alt={alt}
            loading={loading}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className={`block h-full w-full object-cover ${objectPositionClassName}`}
          />
        ) : (
          <div
            role="img"
            aria-label={alt}
            className="flex h-full w-full flex-col items-center justify-center bg-slate-100 p-6 text-center"
          >
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500">
              <ImageOff className="h-4 w-4" aria-hidden="true" />
            </div>
            <p className="font-display text-xs font-semibold text-[#0B1F3A] sm:text-sm">
              {placeholderLabel ?? 'Category photograph unavailable'}
            </p>
            <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-slate-600">
              {isNeutralPlaceholder
                ? 'Reserved for a verified, openly licensed Nigerian photograph.'
                : 'The photograph could not be loaded. Showing a neutral placeholder frame.'}
            </p>
          </div>
        )}
      </div>
      {(caption || (attribution && !showPlaceholder)) && (
        <figcaption className="mt-2 shrink-0 space-y-0.5 text-xs leading-relaxed text-slate-600">
          {caption && <p className="text-[12px] text-slate-700 sm:text-[13px]">{caption}</p>}
          {attribution && !showPlaceholder && (
            <p className="text-[11px] leading-snug text-slate-500">
              <span>Photo: {attribution.photographer}</span>
              <span aria-hidden="true"> · </span>
              <a
                href={attribution.licenceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-slate-300 underline-offset-2 transition-colors hover:text-[#0B1F3A] hover:decoration-slate-500"
              >
                {attribution.licenceShortName}
              </a>
              <span aria-hidden="true"> · </span>
              <a
                href={attribution.originalPageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-slate-300 underline-offset-2 transition-colors hover:text-[#0B1F3A] hover:decoration-slate-500"
              >
                {attribution.sourceRepository}
              </a>
              {attribution.nonAffiliationNote && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="text-slate-500">{attribution.nonAffiliationNote}</span>
                </>
              )}
            </p>
          )}
        </figcaption>
      )}
    </figure>
  );
};
