import { useEffect, useState } from 'react';

export default function ProductMedia({
  product,
  className = 'aspect-[4/5]',
  compact = false,
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [product?.image]);

  const showImage = Boolean(product?.image) && !imgFailed;

  if (showImage) {
    return (
      <div className={`relative overflow-hidden bg-[#ebe6da] ${className}`}>
        <img
          src={product.image}
          alt={`${product.brand} ${product.name}`}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      style={{ backgroundColor: product?.accentBg || '#1c1b18' }}
      className={`relative overflow-hidden text-paper flex flex-col justify-between p-3 sm:p-4 select-none ${className}`}
      role="img"
      aria-label={`${product?.brand || 'TREAD'} ${product?.name || 'Product'}`}
    >
      {/* Subtle blueprint grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
          backgroundSize: compact ? '14px 14px' : '24px 24px',
        }}
      />
      <div className="relative flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] sm:text-xs font-bold uppercase tracking-widest bg-paper/15 px-1.5 py-0.5">
          {product?.code || 'TRD'}
        </span>
        {!compact && (
          <span className="font-mono text-[10px] uppercase tracking-widest opacity-80">
            {product?.category}
          </span>
        )}
      </div>

      <div className="relative">
        <p
          className={`font-display font-bold uppercase tracking-tight leading-none ${
            compact ? 'text-xs truncate' : 'text-xl sm:text-2xl'
          }`}
        >
          {product?.brand}
        </p>
        {!compact && (
          <p className="text-xs sm:text-sm text-paper/80 mt-1 line-clamp-2">
            {product?.name}
          </p>
        )}
      </div>
    </div>
  );
}