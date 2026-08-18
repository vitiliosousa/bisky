import { api } from "./api";

// ── Types ─────────────────────────────────────────────────────────────────────

export type EstadoEmpresa = "ativa" | "trial" | "suspensa" | "expirada";
export type PerfilUtilizador = "administrador" | "gerente" | "funcionario" | "caixa";
export type TipoAuditoria =
  | "empresa_criada"
  | "empresa_suspensa"
  | "empresa_reativada"
  | "empresa_expirada"
  | "plano_alterado"
  | "acesso_renovado"
  | "validade_alterada"
  | "utilizador_criado"
  | "utilizador_bloqueado"
  | "utilizador_desbloqueado"
  | "senha_redefinida"
  | "sessao_suporte_iniciada"
  | "sessao_suporte_terminada";

export type AdminPlano = {
  id: string;
  nome: string;
  descricao: string;
  maxUtilizadores: number | null;
  maxPedidos: number | null;
  preco: number;
  ativo: boolean;
  temContasFinanceiras: boolean;
  temRelatoriosAvancados: boolean;
  temExportacao: boolean;
  temEquipa: boolean;
  empresasActivas?: number;
};

export type AdminEmpresaItem = {
  id: string;
  nome: string;
  responsavel: string;
  email: string | null;
  telefone: string;
  endereco: string;
  createdAt: string;
  planoId: string;
  plano: { id: string; nome: string; preco: number };
  estado: EstadoEmpresa;
  dataExpiracao: string;
  nUtilizadores: number;
};

export type AdminUtilizador = {
  id: string;
  email: string;
  perfil: PerfilUtilizador;
  bloqueado: boolean;
  ultimoAcesso: string | null;
  createdAt: string;
  empresaId: string | null;
  empresa?: { id: string; nome: string; estado: string } | null;
  profile: { id: string; nome: string; telefone?: string } | null;
};

export type AdminActivacao = {
  id: string;
  empresaId: string;
  planoId: string;
  dataInicio: string;
  dataFim: string;
  plano?: { nome: string };
};

export type AdminAuditoriaItem = {
  id: string;
  tipo: TipoAuditoria;
  descricao: string;
  dataHora: string;
  empresaId: string | null;
  adminId: string;
  empresa?: { id: string; nome: string } | null;
};

export type AdminEmpresaDetalhe = AdminEmpresaItem & {
  plano: AdminPlano;
  utilizadores: AdminUtilizador[];
  activacoes: AdminActivacao[];
  auditoria: AdminAuditoriaItem[];
};

// ── Helpers ───────────────────────────────────────────────────────────────────

export function diasRestantes(dataExpiracao: string): number {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const fim = new Date(dataExpiracao);
  fim.setHours(0, 0, 0, 0);
  return Math.round((fim.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
}

export function urgenciaEmpresa(e: AdminEmpresaItem): number {
  if (e.estado === "suspensa") return 0;
  if (e.estado === "expirada") return 1;
  const dias = diasRestantes(e.dataExpiracao);
  if (e.estado === "trial" && dias <= 3) return 2;
  if (dias <= 7) return 3;
  if (e.estado === "trial") return 4;
  return 5;
}

export function initials(nome: string) {
  return nome.trim().split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase() ?? "").join("");
}

export const LABEL_ESTADO: Record<EstadoEmpresa, string> = {
  ativa: "Ativa",
  trial: "Trial",
  suspensa: "Suspensa",
  expirada: "Expirada",
};

export const LABEL_PERFIL: Record<PerfilUtilizador, string> = {
  administrador: "Administrador",
  gerente: "Gerente",
  funcionario: "Funcionário",
  caixa: "Caixa",
};

export const LABEL_AUDITORIA: Partial<Record<TipoAuditoria, string>> = {
  empresa_criada: "Empresa criada",
  empresa_suspensa: "Empresa suspensa",
  empresa_reativada: "Empresa reativada",
  empresa_expirada: "Acesso expirado",
  plano_alterado: "Plano alterado",
  acesso_renovado: "Acesso renovado",
  validade_alterada: "Validade alterada",
  utilizador_criado: "Utilizador criado",
  utilizador_bloqueado: "Utilizador bloqueado",
  utilizador_desbloqueado: "Utilizador desbloqueado",
  senha_redefinida: "Senha redefinida",
  sessao_suporte_iniciada: "Sessão de suporte iniciada",
  sessao_suporte_terminada: "Sessão de suporte terminada",
};

// ── Planos ────────────────────────────────────────────────────────────────────

export const adminPlanos = {
  list: () => api<AdminPlano[]>("/admin/planos"),
  create: (data: Omit<AdminPlano, "id" | "empresasActivas">) =>
    api<AdminPlano>("/admin/planos", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: Partial<Omit<AdminPlano, "id" | "empresasActivas">>) =>
    api<AdminPlano>(`/admin/planos/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  delete: (id: string) => api<void>(`/admin/planos/${id}`, { method: "DELETE" }),
};

// ── Empresas ──────────────────────────────────────────────────────────────────

export const adminEmpresas = {
  list: (q?: string) =>
    api<AdminEmpresaItem[]>(`/admin/empresas${q ? `?q=${encodeURIComponent(q)}` : ""}`),

  get: (id: string) => api<AdminEmpresaDetalhe>(`/admin/empresas/${id}`),

  create: (data: {
    nome: string;
    responsavel: string;
    email?: string;
    telefone?: string;
    endereco?: string;
    planoId: string;
    adminEmail: string;
    adminPassword: string;
    adminNome: string;
    trial?: boolean;
    diasTrial?: number;
    dataExpiracao?: string;
  }) =>
    api<{ id: string }>("/admin/empresas", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (
    id: string,
    data: {
      nome?: string;
      responsavel?: string;
      email?: string;
      telefone?: string;
      endereco?: string;
      planoId?: string;
      estado?: EstadoEmpresa;
      dataExpiracao?: string;
      motivo?: string;
    },
  ) =>
    api<AdminEmpresaItem>(`/admin/empresas/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  delete: (id: string) => api<void>(`/admin/empresas/${id}`, { method: "DELETE" }),
};

// ── Utilizadores ──────────────────────────────────────────────────────────────

export const adminUtilizadores = {
  list: (opts?: { q?: string; bloqueado?: boolean }) => {
    const params = new URLSearchParams();
    if (opts?.q) params.set("q", opts.q);
    if (opts?.bloqueado) params.set("bloqueado", "true");
    const qs = params.toString();
    return api<AdminUtilizador[]>(`/admin/utilizadores${qs ? `?${qs}` : ""}`);
  },

  create: (
    empresaId: string,
    data: { email: string; password: string; nome: string; perfil?: PerfilUtilizador },
  ) =>
    api<AdminUtilizador>(`/admin/empresas/${empresaId}/utilizadores`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (
    empresaId: string,
    uid: string,
    data: { bloqueado?: boolean; perfil?: PerfilUtilizador; novaSenha?: string },
  ) =>
    api<AdminUtilizador>(`/admin/empresas/${empresaId}/utilizadores/${uid}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  delete: (empresaId: string, uid: string) =>
    api<void>(`/admin/empresas/${empresaId}/utilizadores/${uid}`, { method: "DELETE" }),
};

// ── Configurações ─────────────────────────────────────────────────────────────

export type AdminConfig = {
  id: string;
  nomeSistema: string;
  emailSuporte: string;
  diasAviso: number;
  updatedAt: string;
};

export const adminConfiguracoes = {
  get: () => api<AdminConfig>("/admin/configuracoes"),
  update: (data: { nomeSistema?: string; emailSuporte?: string; diasAviso?: number }) =>
    api<AdminConfig>("/admin/configuracoes", { method: "PATCH", body: JSON.stringify(data) }),
};

// ── Auditoria ─────────────────────────────────────────────────────────────────

export const adminAuditoria = {
  list: (opts?: { empresaId?: string; q?: string; tipo?: string }) => {
    const params = new URLSearchParams();
    if (opts?.empresaId) params.set("empresaId", opts.empresaId);
    if (opts?.q) params.set("q", opts.q);
    if (opts?.tipo) params.set("tipo", opts.tipo);
    const qs = params.toString();
    return api<AdminAuditoriaItem[]>(`/admin/auditoria${qs ? `?${qs}` : ""}`);
  },
};
