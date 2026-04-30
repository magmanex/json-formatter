'use client';

import { useRef } from 'react';

interface JsonEditorProps {
  value: string;
  onChange: (v: string) => void;
}

export default function JsonEditor({ value, onChange }: JsonEditorProps) {
  const gutterRef = useRef<HTMLDivElement>(null);
  const lineCount = value ? value.split('\n').length : 1;

  return (
    <div className="flex flex-col flex-1 min-w-0 border-r border-gray-700">
      <div className="px-3 py-1.5 bg-gray-800 border-b border-gray-700 text-xs text-gray-400 font-medium uppercase tracking-wide">
        Input
      </div>
      <div className="flex flex-1 overflow-hidden font-mono text-sm bg-gray-900">
        <div
          ref={gutterRef}
          className="w-10 shrink-0 text-right pr-2 pt-3 bg-gray-850 text-gray-500 select-none overflow-hidden leading-6"
          style={{ backgroundColor: '#111827' }}
          aria-hidden="true"
        >
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i} className="leading-6 pr-1">{i + 1}</div>
          ))}
        </div>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={(e) => {
            if (gutterRef.current) {
              gutterRef.current.scrollTop = (e.target as HTMLTextAreaElement).scrollTop;
            }
          }}
          className="flex-1 bg-gray-900 text-gray-100 resize-none outline-none leading-6 pt-3 pb-3 pl-2 pr-3 font-mono text-sm overflow-auto"
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          placeholder="Paste your JSON here..."
          aria-label="JSON input"
        />
      </div>
    </div>
  );
}
