import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  value: number;
  max?: number;
  onChange: (next: number) => void;
}

export function QuantityStepper({ value, max = 99, onChange }: QuantityStepperProps) {
  return (
    <div className="inline-flex items-center border border-slate-300 rounded-[2px] bg-white">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={value <= 1}
        className="px-2.5 py-1.5 text-ink hover:bg-slate-100 disabled:opacity-40"
        aria-label="Decrease quantity"
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <span className="px-3 py-1 text-sm font-semibold min-w-[2.25rem] text-center">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className="px-2.5 py-1.5 text-ink hover:bg-slate-100 disabled:opacity-40"
        aria-label="Increase quantity"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
