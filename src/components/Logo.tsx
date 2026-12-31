import logo from "@/data/logo.json";

export function Crest({ className }: { className?: string }) {
  const [w, h] = logo.crest.box;
  return (
    <svg className={className} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false">
      <path fill="currentColor" fillRule="evenodd" d={logo.crest.d} />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  const [w, h] = logo.word.box;
  return (
    <svg className={className} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false">
      <path fill="currentColor" fillRule="evenodd" d={logo.word.d} />
    </svg>
  );
}
