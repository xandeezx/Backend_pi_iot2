import { Fragment } from 'react';

// Subconjunto textual de Markdown: sem HTML, links ativos ou dangerouslySetInnerHTML.
export function MessageText({ text }: { text: string }) {
  return <>{text.split('\n').map((raw, index) => {
    const line = raw.replace(/^(\s*(?:[-*]\s+)?)(\*{0,2})([^*\n]{1,90}:)(\*{1,2})(?=\s|$)/, (_all, prefix: string, open: string, title: string) => `${prefix}${open ? `**${title}**` : title}`);
    const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return <Fragment key={index}>{index > 0 && <br />}{parts.map((part, i) => part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part.startsWith('*') && part.endsWith('*') && part.length > 2 ? <em key={i}>{part.slice(1, -1)}</em> : <Fragment key={i}>{part}</Fragment>)}</Fragment>;
  })}</>;
}
