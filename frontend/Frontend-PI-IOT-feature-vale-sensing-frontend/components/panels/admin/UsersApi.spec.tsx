import { afterEach, expect, test, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UsersProvider } from './UsersProvider';
import { UsersPanel } from './UsersPanel';
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
test('cadastro real espera persistencia e nao insere usuario quando backend recusa', async () => {
  vi.stubEnv('NEXT_PUBLIC_DATA_SOURCE', 'api');
  const fetcher = vi.fn().mockResolvedValueOnce({ ok: false, json: async () => ({ erro: 'Acesso negado pelo servidor.' }) }).mockResolvedValueOnce({ ok: true, json: async () => ({ id: 'real-1', nome: 'Pessoa Teste', email: 'teste@exemplo.invalid', perfil: 'produtor', ativo: true, createdAt: '2026-11-05T12:00:00Z' }) });
  vi.stubGlobal('fetch', fetcher);
  const user = userEvent.setup();
  render(<UsersProvider initial={[]}><UsersPanel /></UsersProvider>);
  await user.click(screen.getByRole('button', { name: 'Novo usuário' }));
  await user.type(screen.getByLabelText(/Nome completo/), 'Pessoa Teste');
  await user.type(screen.getByLabelText(/^E-mail/), 'teste@exemplo.invalid');
  await user.type(screen.getByLabelText(/^Senha/), 'SenhaTeste123');
  await user.click(screen.getByRole('button', { name: 'Salvar' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Acesso negado pelo servidor.');
  expect(screen.queryByRole('table')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Salvar' }));
  await waitFor(() => expect(screen.getByRole('table')).toHaveTextContent('Pessoa Teste'));
  expect(screen.getByRole('table')).not.toHaveTextContent('não salvo');
  const request = JSON.parse(fetcher.mock.calls[1]![1].body);
  expect(request.perfil).toBe('produtor'); expect(request.senha).toBe('SenhaTeste123');
});

test('edicao confirmada pelo backend nao aparece como nao salva', async () => {
  vi.stubEnv('NEXT_PUBLIC_DATA_SOURCE', 'api');
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: 'real-1', nome: 'Nome persistido', email: 'teste@exemplo.invalid', perfil: 'produtor', ativo: true, createdAt: '2026-11-05T12:00:00Z' }) }));
  const user = userEvent.setup();
  render(<UsersProvider initial={[{ id: 'real-1', name: 'Nome anterior', email: 'teste@exemplo.invalid', profile: 'produtor', status: 'ativo', createdAt: '2026-11-05T12:00:00Z', lastAccess: null }]}><UsersPanel /></UsersProvider>);
  await user.click(screen.getByRole('button', { name: 'Editar Nome anterior' }));
  await user.clear(screen.getByLabelText(/Nome completo/)); await user.type(screen.getByLabelText(/Nome completo/), 'Nome persistido');
  await user.click(screen.getByRole('button', { name: 'Salvar' }));
  await waitFor(() => expect(screen.getByRole('table')).toHaveTextContent('Nome persistido'));
  expect(screen.getByRole('table')).not.toHaveTextContent('não salvo');
});
