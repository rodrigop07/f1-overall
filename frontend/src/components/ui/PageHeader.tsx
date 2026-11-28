import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface PageHeaderProps {
  backLink?: { to: string; label: string };
  context?: string;
  accentColor?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  toolbar?: ReactNode;
}

export function PageHeader({
  backLink,
  context,
  accentColor = '#E11D2E',
  title,
  description,
  actions,
  toolbar,
}: PageHeaderProps) {
  return (
    <header className="border-b border-white/[0.08] pb-7 sm:pb-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 space-y-2.5">
          {backLink && (
            <Link
              to={backLink.to}
              className="focus-ring inline-flex items-center gap-1.5 rounded-md py-0.5 text-xs font-medium text-[#A1A3AD] transition-colors hover:text-[#F4F3EF]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{backLink.label}</span>
            </Link>
          )}

          {context && (
            <div className="flex items-center gap-2.5">
              <span
                className="h-3.5 w-[3px] rounded-full shrink-0"
                style={{ backgroundColor: accentColor }}
                aria-hidden="true"
              />
              <span className="text-xs font-semibold tracking-wide text-[#A1A3AD]">
                {context}
              </span>
            </div>
          )}

          <h1 className="font-display text-3xl font-bold tracking-tight text-[#F4F3EF] leading-[1.06] sm:text-4xl lg:text-[2.65rem]">
            {title}
          </h1>

          {description && (
            <p className="max-w-[68ch] text-sm leading-relaxed text-[#A1A3AD] sm:text-[15px]">
              {description}
            </p>
          )}
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>
        )}
      </div>

      {toolbar && (
        <div className="mt-6 border-t border-white/[0.06] pt-5">{toolbar}</div>
      )}
    </header>
  );
}
