import type { ReactNode } from 'react';

interface SurfacePanelProps {
  title?: string;
  description?: string;
  icon?: ReactNode;
  headerRight?: ReactNode;
  noPadding?: boolean;
  className?: string;
  as?: 'section' | 'aside' | 'div';
  children: ReactNode;
}

export function SurfacePanel({
  title,
  description,
  icon,
  headerRight,
  noPadding = false,
  className = '',
  as: Tag = 'section',
  children,
}: SurfacePanelProps) {
  const hasHeader = Boolean(title || description || headerRight);

  return (
    <Tag
      className={`rounded-xl border border-white/[0.08] bg-[#121317] ${
        noPadding ? 'overflow-hidden' : 'p-5 sm:p-6'
      } ${className}`}
    >
      {hasHeader && (
        <div
          className={`flex flex-wrap items-start justify-between gap-3 ${
            noPadding
              ? 'border-b border-white/[0.08] px-5 py-4'
              : 'mb-5'
          }`}
        >
          <div className="min-w-0 space-y-1">
            {title && (
              <div className="flex items-center gap-2">
                {icon && <span className="shrink-0">{icon}</span>}
                <h2 className="text-base font-semibold tracking-tight text-[#F4F3EF]">
                  {title}
                </h2>
              </div>
            )}
            {description && (
              <p className="max-w-[68ch] text-xs leading-relaxed text-[#A1A3AD]">
                {description}
              </p>
            )}
          </div>
          {headerRight && <div className="shrink-0">{headerRight}</div>}
        </div>
      )}
      {children}
    </Tag>
  );
}
