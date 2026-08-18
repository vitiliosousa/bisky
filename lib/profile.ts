import { api } from "./api";

export interface PerfilUtilizador {
  nome: string;
  email: string;
  telefone: string;
  endereco: string;
  negocio: string;
  papel: string;
  bio: string;
  /** MZN por hora de trabalho — usado no custo de mão de obra dos produtos. */
  valorHora: number;
  /** % sobre o custo directo para cobrir luz, água, gás, etc. */
  taxaCustoIndireto: number;
}

export const PERFIL_PADRAO: PerfilUtilizador = {
  nome: "",
  email: "",
  telefone: "",
  endereco: "",
  negocio: "",
  papel: "Confeiteira",
  bio: "",
  valorHora: 0,
  taxaCustoIndireto: 0,
};

type ApiProfile = {
  nome: string;
  telefone: string;
  endereco: string;
  negocio: string;
  papel: string;
  bio: string;
  valorHora: number;
  taxaCustoIndireto: number;
};

export async function fetchPerfil(email?: string): Promise<PerfilUtilizador> {
  const profile = await api<ApiProfile>("/api/profile");
  return {
    nome: profile.nome,
    email: email ?? "",
    telefone: profile.telefone,
    endereco: profile.endereco,
    negocio: profile.negocio,
    papel: profile.papel,
    bio: profile.bio,
    valorHora: profile.valorHora ?? 0,
    taxaCustoIndireto: profile.taxaCustoIndireto ?? 0,
  };
}

export async function savePerfil(perfil: PerfilUtilizador) {
  await api("/api/profile", {
    method: "PATCH",
    body: JSON.stringify({
      nome: perfil.nome.trim(),
      telefone: perfil.telefone.trim(),
      endereco: perfil.endereco.trim(),
      negocio: perfil.negocio.trim(),
      papel: perfil.papel.trim(),
      bio: perfil.bio.trim(),
      valorHora: perfil.valorHora,
      taxaCustoIndireto: perfil.taxaCustoIndireto,
    }),
  });
  window.dispatchEvent(new CustomEvent("bisky:profile-updated"));
}

/** @deprecated use fetchPerfil */
export function getPerfil(): PerfilUtilizador {
  return PERFIL_PADRAO;
}
