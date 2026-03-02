import { RomSize, ROM_SIZE_OPTIONS } from '../../types';

interface RomSizeBadgeProps {
  size: RomSize;
  showDecompositionWarning?: boolean;
}

const colorMap: Record<RomSize, string> = {
  XS: 'bg-green-100 text-green-800 border-green-200',
  S: 'bg-green-100 text-green-800 border-green-200',
  M: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  ML: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  L: 'bg-orange-100 text-orange-800 border-orange-200',
  XL: 'bg-orange-100 text-orange-800 border-orange-200',
  XXL: 'bg-red-100 text-red-800 border-red-200',
  XXXL: 'bg-red-100 text-red-800 border-red-200',
};

export default function RomSizeBadge({ size, showDecompositionWarning = true }: RomSizeBadgeProps) {
  const option = ROM_SIZE_OPTIONS.find((o) => o.value === size);
  const requiresDecomposition = size === 'XXL' || size === 'XXXL';

  return (
    <span className="inline-flex items-center gap-1">
      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${colorMap[size]}`}>
        {size}
      </span>
      {requiresDecomposition && showDecompositionWarning && (
        <span className="text-xs text-red-600 font-medium">⚠ Decomposition Required</span>
      )}
      {option && (
        <span className="text-xs text-gray-400">{option.loe}</span>
      )}
    </span>
  );
}
