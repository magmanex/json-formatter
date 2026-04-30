'use client';

import type { FormatterStrategy } from '@/lib/formatter';

interface ToolbarProps {
  onFormat: () => void;
  onClear: () => void;
  onCopy: () => void;
  strategy: FormatterStrategy;
  copySuccess: boolean;
  hasInput: boolean;
}

const badgeColor: Record<FormatterStrategy, string> = {
  strict: 'bg-green-600',
  lenient: 'bg-yellow-500',
  heuristic: 'bg-orange-500',
  raw: 'bg-red-600',
};

const strategyLabel: Record<FormatterStrategy, string> = {
  strict: 'Strict JSON',
  lenient: 'Lenient (auto-fixed)',
  heuristic: 'Heuristic indent',
  raw: 'Raw (unparseable)',
};

export default function Toolbar({ onFormat, onClear, onCopy, strategy, copySuccess, hasInput }: ToolbarProps) {
  return (
    <div className="flex items-center gap-3 px-4 py-2 bg-gray-800 border-b border-gray-700">
      <button
        onClick={onFormat}
        className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-sm font-medium transition-colors"
        aria-label="Format JSON"
      >
        Format
      </button>
      <button
        onClick={onCopy}
        disabled={!hasInput}
        className="px-3 py-1.5 rounded bg-gray-600 hover:bg-gray-500 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-medium transition-colors"
        aria-label="Copy formatted output"
      >
        {copySuccess ? 'Copied!' : 'Copy'}
      </button>
      <button
        onClick={onClear}
        disabled={!hasInput}
        className="px-3 py-1.5 rounded bg-gray-600 hover:bg-gray-500 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-medium transition-colors"
        aria-label="Clear input"
      >
        Clear
      </button>

      {hasInput && (
        <span
          className={`ml-auto px-2.5 py-1 rounded-full text-xs font-semibold text-white ${badgeColor[strategy]}`}
          aria-label={`Formatting strategy: ${strategyLabel[strategy]}`}
        >
          {strategyLabel[strategy]}
        </span>
      )}
    </div>
  );
}
