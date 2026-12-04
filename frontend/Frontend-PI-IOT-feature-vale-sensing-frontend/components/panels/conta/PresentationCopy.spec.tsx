import { afterEach, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProfileProvider } from '@/components/providers/ProfileProvider';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { ProfilesView } from '@/components/panels/admin/ProfilesView';
import { ProfilePanel } from './ProfilePanel';
import { SettingsPanel } from './SettingsPanel';
vi.mock('next/navigation', () => ({ usePathname: () => '/perfil', useRouter: () => ({ push: vi.fn() }) }));
afterEach(() => { vi.unstubAllEnvs(); localStorage.clear(); });
const wrap = (ui: React.ReactNode) => render(<ThemeProvider><ProfileProvider>{ui}</ProfileProvider></ThemeProvider>);

test('modo API descreve RBAC implementado sem prometer isolamento por propriedade', () => {
  vi.stubEnv('NEXT_PUBLIC_DATA_SOURCE', 'api');
  const { container } = render(<ProfilesView profiles={[{ id: 'administrador', label: 'Administrador', description: 'Gerencia contas.', note: 'Permissões verificadas no Express.' }]} />);
  expect(container).toHaveTextContent('Login e permissões são verificados no Express');
  expect(container).toHaveTextContent('isolamento entre propriedades ainda não está implementado');
  expect(container).not.toHaveTextContent('servidor, que ainda não existem');
  expect(container).not.toHaveTextContent('não há controle de acesso nesta fase');
});
test('perfil exibido vem da conta verificada, mesmo com preferencia local de outro papel', () => {
  vi.stubEnv('NEXT_PUBLIC_DATA_SOURCE', 'api'); localStorage.setItem('vs-profile', 'admin');
  wrap(<ProfilePanel account={{ name: 'Conta de teste', email: 'teste@exemplo.invalid', profile: 'analista' }} />);
  expect(screen.getByRole('heading', { name: 'Analista' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Histórico' })).toHaveAttribute('href', '/analista/historico');
  expect(screen.queryByRole('group', { name: /Trocar de perfil/ })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Sair da conta' })).toBeInTheDocument();
});
test('restaurar aparencia no modo API nao altera o perfil da conta nem promete IA configurada', async () => {
  vi.stubEnv('NEXT_PUBLIC_DATA_SOURCE', 'api'); localStorage.setItem('vs-profile', 'admin');
  const { container } = wrap(<SettingsPanel />);
  expect(container).toHaveTextContent('Login, sessão e permissões implementados no servidor');
  expect(container).toHaveTextContent('depende de credencial no servidor');
  expect(container).not.toHaveTextContent('Não existem nesta versão');
  await userEvent.click(screen.getByRole('button', { name: 'Restaurar preferências' }));
  expect(localStorage.getItem('vs-profile')).toBe('admin');
  expect(screen.getByRole('status')).toHaveTextContent('perfil da conta não foi alterado');
});
