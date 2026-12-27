import * as LucideIcons from 'lucide-react';

interface DynamicIconProps extends React.SVGProps<SVGSVGElement> {
  name: string;
  size?: number | string;
  color?: string;
  strokeWidth?: number | string;
}

export function DynamicIcon({ name, size = 24, ...props }: DynamicIconProps) {
  // Try to find the icon inside Lucide by name
  const IconComponent = (LucideIcons as unknown as Record<string, React.ComponentType<LucideIcons.LucideProps>>)[name];

  if (!IconComponent) {
    // Return a fallback (e.g. an alert or box) if the icon name is invalid or empty
    const FallbackIcon = LucideIcons.HelpCircle;
    return <FallbackIcon size={size} {...props} />;
  }

  return <IconComponent size={size} {...props} />;
}
