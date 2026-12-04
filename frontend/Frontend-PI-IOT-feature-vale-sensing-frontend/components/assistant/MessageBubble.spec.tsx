import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MessageBubble } from './MessageBubble';
describe('mensagens reais do assistente', () => {
  it.each([['pending', 'aguardando resposta'], ['answered', 'respondida'], ['unavailable', 'resposta indisponível']] as const)('estado %s reflete a requisicao', (delivery, label) => {
    render(<ul><MessageBubble message={{ id: '1', author: 'user', text: 'Oi', sentAt: '2026-11-05T12:00:00Z', delivery }} /></ul>);
    expect(screen.getByText(new RegExp(`Enviada · ${label}`))).toBeInTheDocument();
    expect(screen.queryByText(/em preparação/)).toBeNull();
  });
  it('formata enfase e remove asterisco solto em titulo sem interpretar HTML', () => {
    const { container } = render(<ul><MessageBubble message={{ id: '2', author: 'assistant', text: '**Desenvolvimento:**\nDesenvolvimento:* Teste\n**Desenvolvimento:* Outro\n<img src=x onerror=alert(1)>', sentAt: '2026-11-05T12:00:00Z' }} /></ul>);
    expect(container.querySelector('strong')).toHaveTextContent('Desenvolvimento:');
    expect(container.textContent).not.toContain('Desenvolvimento:*'); expect(container.querySelector('img')).toBeNull();
  });
});
