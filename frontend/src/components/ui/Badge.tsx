interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'secondary' | 'success' | 'destructive' | 'warning' | 'muted';
  className?: string;
}

const variantStyles: Record<string, string> = {
  default: 'bg-blue-100 text-blue-800',
  secondary: 'bg-yellow-100 text-yellow-800',
  success: 'bg-green-100 text-green-800',
  destructive: 'bg-red-100 text-red-800',
  warning: 'bg-orange-100 text-orange-800',
  muted: 'bg-gray-100 text-gray-600',
};

export default function Badge({ children, variant = 'default', className = '' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variantStyles[variant]} ${className}`}>
      {children}
    </span>
  );
}
