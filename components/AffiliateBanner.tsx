'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export type AffiliateCreative = {
  src?: string;
  imageSrc?: string;
  clickUrl?: string;
  width: number;
  height: number;
  title?: string;
};

/** Add creatives to each array to rotate them automatically in that placement. */
export const AFFILIATE_BANNERS = {
  card: [
    {
      src: 'https://refbanners.com/I?tag=d_6413690m_1599c_&site=6413690&ad=3590',
      width: 300,
      height: 250,
    },
    {
      imageSrc: 'https://account.superpartners.com/Media/Download?mediaItemId=104193',
      clickUrl: 'https://betway.com/?s=bfp49574&a=spadid234828&mid=104193',
      width: 300,
      height: 250,
    },
  ],
  landscape: [
    {
      src: 'https://refbanners.com/I?tag=d_6413690m_1599c_&site=6413690&ad=3076',
      width: 928,
      height: 244,
    },
    {
      imageSrc: 'https://account.superpartners.com/Media/Download?mediaItemId=104217',
      clickUrl: 'https://betway.com/?s=bfp49574&a=spadid234828&mid=104217',
      width: 928,
      height: 244,
    },
  ],
  strip: [
    {
      src: 'https://refbanners.com/I?tag=d_6413690m_1599c_&site=6413690&ad=8011',
      width: 728,
      height: 90,
    },
    {
      imageSrc: 'https://account.superpartners.com/Media/Download?mediaItemId=104191',
      clickUrl: 'https://betway.com/?s=bfp49574&a=spadid234828&mid=104191',
      width: 728,
      height: 90,
    },
  ],
} satisfies Record<string, readonly AffiliateCreative[]>;

export type AffiliateBannerPreset = keyof typeof AFFILIATE_BANNERS;

type AffiliateBannerProps = {
  /** Rotate through these creatives, or use a preset's configured creative array. */
  banners?: readonly AffiliateCreative[];
  preset?: AffiliateBannerPreset;
  /** Use src/width/height for a single custom banner. */
  src?: string;
  width?: number;
  height?: number;
  title?: string;
  className?: string;
  showLabel?: boolean;
  /** Rotation interval in milliseconds. Defaults to 7.5 seconds. */
  intervalMs?: number;
};

export default function AffiliateBanner({
  banners,
  preset,
  src,
  width,
  height,
  title = 'Publicidade de afiliado',
  className = '',
  showLabel = true,
  intervalMs = 7500,
}: AffiliateBannerProps) {
  const customCreative: AffiliateCreative[] | undefined =
    src && width && height ? [{ src, width, height, title }] : undefined;
  const creatives: readonly AffiliateCreative[] | undefined =
    banners ?? (preset ? AFFILIATE_BANNERS[preset] : customCreative);
  const [activeIndex, setActiveIndex] = useState(0);
  const frameViewportRef = useRef<HTMLDivElement>(null);
  const [frameScale, setFrameScale] = useState(1);

  if (
    !creatives?.length ||
    creatives.some((creative) => (!creative.src && !creative.imageSrc) || !creative.width || !creative.height)
  ) {
    throw new Error('AffiliateBanner requires a preset, banners, or src, width, and height.');
  }

  useEffect(() => {
    setActiveIndex(0);
    if (creatives.length < 2) return;

    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % creatives.length);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [creatives, intervalMs]);

  const creative = creatives[activeIndex % creatives.length];
  const ratioStyle = {
    aspectRatio: `${creative.width} / ${creative.height}`,
  } satisfies CSSProperties;

  useEffect(() => {
    const viewport = frameViewportRef.current;
    if (!viewport || !creative.src) return;

    const updateScale = () => {
      setFrameScale(Math.min(1, viewport.clientWidth / creative.width));
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [creative.src, creative.width]);

  return (
    <aside
      className={className}
      aria-label="Publicidade"
      style={{
        width: '100%',
        minWidth: 0,
        background: 'transparent',
        border: 0,
        boxShadow: 'none',
      }}
    >
      {showLabel ? (
        <p className="mb-2 text-center text-[10px] font-semibold uppercase tracking-editorial text-ink-subtle">
          Publicidade · 18+
        </p>
      ) : null}
      <div
        style={{
          ...ratioStyle,
          width: '100%',
          maxWidth: `${creative.width}px`,
          margin: '0 auto',
          overflow: 'hidden',
          position: 'relative',
          background: 'transparent',
          border: 0,
          boxShadow: 'none',
        }}
      >
        {creative.imageSrc ? (
          <a
            href={creative.clickUrl}
            target="_blank"
            rel="sponsored nofollow noopener noreferrer"
            aria-label={creative.title ?? title}
            style={{ position: 'absolute', inset: 0, display: 'block' }}
          >
            <Image
              src={creative.imageSrc}
              alt={creative.title ?? title}
              width={creative.width}
              height={creative.height}
              unoptimized
              loading="lazy"
              style={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </a>
        ) : (
          <div ref={frameViewportRef} style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
            <iframe
              key={creative.src}
              src={creative.src}
              title={creative.title ?? title}
              width={creative.width}
              height={creative.height}
              scrolling="no"
              frameBorder={0}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              style={{
                display: 'block',
                width: `${creative.width}px`,
                height: `${creative.height}px`,
                maxWidth: 'none',
                border: 0,
                transform: `translateX(-50%) scale(${frameScale})`,
                transformOrigin: 'top center',
                left: '50%',
                position: 'absolute',
              }}
            />
          </div>
        )}
      </div>
      {showLabel ? (
        <p className="mt-2 text-center text-[10px] leading-snug text-ink-subtle">
          Jogue com responsabilidade. Apostas envolvem risco.{' '}
          <Link href="/divulgacao-afiliados" className="underline hover:text-ink">
            Divulgação de afiliados
          </Link>
        </p>
      ) : null}
    </aside>
  );
}
