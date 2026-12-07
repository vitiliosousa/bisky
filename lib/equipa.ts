import { api } from "./api";

export type PerfilUtilizador = "administrador" | "gerente" | "funcionario" | "caixa";

export type MembroEquipa = {
  id: string;
  email: string;
  nome: string;
  perfil: PerfilUtilizador;
  bloqueado: boolean;
  ultimoAcesso: string | null;
  /** Telas atribuídas (vazio para administradores, que têm acesso total). */
  acessos: string[];
  eu: boolean;
};

export type EquipaResponse = {
  membros: MembroEquipa[];
};

export const PERFIL_LABEL: Record<PerfilUtilizador, string> = {
  administrador: "Administrador",
  gerente: "Gerente",
  funcionario: "Funcionário",
  caixa: "Caixa",
};

export function fetchEquipa() {
  return api<EquipaResponse>("/api/equipa");
}

export function convidarMembro(data: {
  email: string;
  password: string;
  nome: string;
  perfil: PerfilUtilizador;
  acessos?: string[];
}) {
  return api<MembroEquipa>("/api/equipa", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function alterarMembro(
  id: string,
  data: Partial<{ perfil: PerfilUtilizador; bloqueado: boolean; novaSenha: string; acessos: string[] }>,
) {
  return api<MembroEquipa>(`/api/equipa/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function removerMembro(id: string) {
  return api(`/api/equipa/${id}`, { method: "DELETE" });
}
