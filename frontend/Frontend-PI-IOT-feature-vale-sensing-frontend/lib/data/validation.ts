/* Validação PURA do formulário demonstrativo de usuário (sem persistência, sem rede). Mensagens em pt-BR. */
import { PROFILE_IDS, USER_STATUSES, type ProfileId, type UserInput, type UserInputErrors, type UserStatus, type UserValidation } from "./contracts/admin";

const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
export const NAME_MIN = 3;
export const NAME_MAX = 80;
export const EMAIL_MAX = 120;

export function validateUserInput(input: Partial<Record<keyof UserInput, unknown>>): UserValidation {
  const errors: UserInputErrors = {};
  const name = typeof input.name === "string" ? input.name.trim().replace(/\s+/g, " ") : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";

  if (!name) errors.name = "Informe o nome.";
  else if (name.length < NAME_MIN) errors.name = `O nome deve ter ao menos ${NAME_MIN} caracteres.`;
  else if (name.length > NAME_MAX) errors.name = `O nome deve ter no máximo ${NAME_MAX} caracteres.`;

  if (!email) errors.email = "Informe o e-mail.";
  else if (email.length > EMAIL_MAX || !EMAIL_RE.test(email)) errors.email = "Informe um e-mail válido, como nome@exemplo.invalid.";

  const profile = PROFILE_IDS.find((p) => p === input.profile);
  if (!profile) errors.profile = "Escolha um perfil: Produtor, Analista ou Administrador.";
  const status = USER_STATUSES.find((s) => s === input.status);
  if (!status) errors.status = "Escolha uma situação: ativo, inativo ou pendente.";

  if (Object.keys(errors).length > 0 || !profile || !status) return { valid: false, errors };
  return { valid: true, value: { name, email, profile: profile as ProfileId, status: status as UserStatus }, errors: {} };
}
