import { useTheme } from '../contexts/ThemeContext';

interface BrandLogoProps {
  compact?: boolean;
  subtitle?: string;
}

export const DEFAULT_LOGO_PATH = '/logo.webp';

export function BrandLogo({ compact = false, subtitle }: BrandLogoProps) {
  const { settings } = useTheme();
  const brandName = settings.brandName || 'SAMA DIGI';
  const logoSrc = settings.logoUrl || DEFAULT_LOGO_PATH;

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <img
        src={logoSrc}
        alt={`Logo ${brandName}`}
        width={40}
        height={40}
        className="h-10 w-auto max-w-[140px] shrink-0 object-contain"
      />
      {!compact && (
        <div className="leading-none">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-base font-extrabold tracking-tight text-sd-ink">
              {brandName}
            </span>
            <span className="font-mono text-[11px] font-medium text-sd-accent">LMS</span>
          </div>
          {subtitle && (
            <p className="mt-1 text-xs text-sd-muted font-normal">{subtitle}</p>
          )}
        </div>
      )}
    </div>
  );
}
