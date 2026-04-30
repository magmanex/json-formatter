'use client';

import { useState, useEffect, useCallback } from 'react';
import { formatJson, type FormatterResult } from '@/lib/formatter';
import JsonEditor from '@/components/JsonEditor';
import JsonOutput from '@/components/JsonOutput';
import Toolbar from '@/components/Toolbar';

const EMPTY_RESULT: FormatterResult = { formatted: '', strategy: 'raw', warnings: [] };

export default function FormatterPage() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<FormatterResult>(EMPTY_RESULT);
  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => {
      setResult(formatJson(input));
    }, 300);
    return () => clearTimeout(id);
  }, [input]);

  const handleFormat = useCallback(() => {
    setResult(formatJson(input));
  }, [input]);

  const handleClear = useCallback(() => {
    setInput('');
    setResult(EMPTY_RESULT);
  }, []);

  const handleCopy = useCallback(async () => {
    if (!result.formatted) return;
    try {
      await navigator.clipboard.writeText(result.formatted);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch {
      // clipboard API not available
    }
  }, [result.formatted]);

  return (
    <div className="flex flex-col h-screen bg-gray-950 text-gray-100">
      <header className="flex items-center px-4 py-3 bg-gray-900 border-b border-gray-700 shrink-0">
        <h1 className="text-lg font-bold text-white tracking-tight">JSON Formatter</h1>
        <span className="ml-2 text-xs text-gray-500">— paste, format, copy</span>
      </header>

      <Toolbar
        onFormat={handleFormat}
        onClear={handleClear}
        onCopy={handleCopy}
        strategy={result.strategy}
        copySuccess={copySuccess}
        hasInput={input.trim().length > 0}
      />

      <div className="flex flex-1 overflow-hidden">
        <JsonEditor value={input} onChange={setInput} />
        <JsonOutput value={result.formatted} />
      </div>

      {result.warnings.length > 0 && (
        <div
          role="alert"
          className="shrink-0 px-4 py-2 bg-yellow-900/40 border-t border-yellow-700/50 text-yellow-200 text-sm flex gap-4 flex-wrap"
        >
          {result.warnings.map((w, i) => (
            <span key={i} className="flex items-center gap-1">
              <span aria-hidden="true">⚠</span>
              {w}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
