'use client';

interface JsonOutputProps {
  value: string;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function colorize(json: string): string {
  const escaped = escapeHtml(json);
  return escaped
    // Keys: "key":
    .replace(/"([^"\\]*(\\.[^"\\]*)*)"(\s*):/g, '<span class="text-blue-400">"$1"</span>$3:')
    // String values: : "value"
    .replace(/:\s*"([^"\\]*(\\.[^"\\]*)*)"/g, (match, val) => {
      return match.replace(`"${val}"`, `<span class="text-green-400">"${val}"</span>`);
    })
    // Numbers
    .replace(/:\s*(-?\d+\.?\d*(?:[eE][+-]?\d+)?)/g, (match, num) => {
      return match.replace(num, `<span class="text-yellow-400">${num}</span>`);
    })
    // Booleans and null
    .replace(/:\s*(true|false|null)/g, (match, val) => {
      return match.replace(val, `<span class="text-purple-400">${val}</span>`);
    });
}

export default function JsonOutput({ value }: JsonOutputProps) {
  const lines = value ? value.split('\n') : [];

  return (
    <div className="flex flex-col flex-1 min-w-0">
      <div className="px-3 py-1.5 bg-gray-800 border-b border-gray-700 text-xs text-gray-400 font-medium uppercase tracking-wide">
        Output
      </div>
      <div className="flex flex-1 overflow-auto font-mono text-sm bg-gray-900">
        {value ? (
          <>
            <div
              className="w-10 shrink-0 text-right pr-2 pt-3 text-gray-500 select-none leading-6"
              style={{ backgroundColor: '#111827' }}
              aria-hidden="true"
            >
              {lines.map((_, i) => (
                <div key={i} className="leading-6 pr-1">{i + 1}</div>
              ))}
            </div>
            <pre
              className="flex-1 pl-2 pr-3 pt-3 pb-3 leading-6 whitespace-pre text-gray-100 overflow-visible"
              dangerouslySetInnerHTML={{ __html: colorize(value) }}
              aria-label="Formatted JSON output"
              aria-live="polite"
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-600 text-sm italic">
            Formatted output will appear here
          </div>
        )}
      </div>
    </div>
  );
}
