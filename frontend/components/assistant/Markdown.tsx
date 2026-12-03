"use client";

import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/cn";

/**
 * Styled elements for assistant replies. No raw HTML is rendered (react-markdown escapes it) and
 * unsafe link protocols are dropped by its default URL sanitizer.
 */
const components: Components = {
  h1: ({ children }) => <h3 className="mb-2 mt-5 font-display text-[17px] font-semibold leading-6 text-ink first:mt-0">{children}</h3>,
  h2: ({ children }) => <h3 className="mb-2 mt-5 font-display text-[16px] font-semibold leading-6 text-ink first:mt-0">{children}</h3>,
  h3: ({ children }) => <h4 className="mb-1.5 mt-4 font-display text-[14.5px] font-semibold leading-6 text-aqua first:mt-0">{children}</h4>,
  h4: ({ children }) => <h5 className="mb-1 mt-3 text-[13.5px] font-semibold text-ink first:mt-0">{children}</h5>,
  p: ({ children }) => <p className="my-2.5 first:mt-0 last:mb-0">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
  em: ({ children }) => <em className="italic text-ink/90">{children}</em>,
  ul: ({ children }) => <ul className="my-2.5 list-disc space-y-1.5 pl-5 marker:text-aqua/70 first:mt-0 last:mb-0">{children}</ul>,
  ol: ({ children }) => <ol className="my-2.5 list-decimal space-y-1.5 pl-5 marker:text-aqua/70 first:mt-0 last:mb-0">{children}</ol>,
  li: ({ children }) => <li className="pl-1 [&>ol]:mt-1.5 [&>p]:my-1 [&>ul]:mt-1.5">{children}</li>,
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-aqua underline decoration-aqua/40 underline-offset-2 hover:decoration-aqua">
      {children}
    </a>
  ),
  blockquote: ({ children }) => <blockquote className="my-3 border-l-2 border-aqua/50 pl-4 text-muted">{children}</blockquote>,
  hr: () => <hr className="my-4 border-white/10" />,
  code: ({ className, children }) =>
    className ? (
      <code className={cn("font-mono text-[12.5px]", className)}>{children}</code>
    ) : (
      <code className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[12.5px] text-aqua">{children}</code>
    ),
  pre: ({ children }) => (
    <pre className="my-3 overflow-x-auto rounded-2xl border border-teal-600/50 bg-navy-950/80 p-4 text-ink">{children}</pre>
  ),
  table: ({ children }) => (
    <div className="my-3 overflow-x-auto rounded-2xl border border-teal-600/50">
      <table className="w-full border-collapse text-left text-[13px]">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-white/5">{children}</thead>,
  th: ({ children }) => <th className="border-b border-teal-600/50 px-3 py-2 text-[12px] font-semibold text-ink">{children}</th>,
  td: ({ children }) => <td className="border-b border-white/5 px-3 py-2 align-top last:border-b-0">{children}</td>,
};

export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("text-[14px] leading-[1.7] text-ink/95", className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
