import type { PlanoFeatures } from "./types";

/** Telas que podem ser atribuídas a cada utilizador (espelha o backend: src/lib/acessos.ts). */
export const MODULOS = [
  { id: "dashboard", label: "Dashboard", href: "/dashboard" },
  { id: "pedidos", label: "Pedidos", href: "/pedidos" },
  { id: "clientes", label: "Clientes", href: "/clientes" },
  { id: "produtos", label: "Produtos", href: "/produtos" },
  { id: "ingredientes", label: "Ingredientes", href: "/ingredientes" },
  { id: "materiais", label: "Materiais", href: "/materiais" },
  { id: "perdas", label: "Perdas", href: "/perdas" },
  { id: "calendario", label: "Calendário", href: "/calendario" },
  { id: "caixa", label: "Fluxo de caixa", href: "/caixa" },
  { id: "contas-receber", label: "Contas a receber", href: "/contas-receber" },
  { id: "contas-pagar", label: "Contas a pagar", href: "/contas-pagar" },
  { id: "relatorios", label: "Relatórios", href: "/relatorios" },
  { id: "calculadora", label: "Calculadora", href: "/calculadora" },
  { id: "equipa", label: "Equipa", href: "/equipa" },
] as const;

export type ModuloId = (typeof MODULOS)[number]["id"];

/** Módulo a que um caminho pertence; `null` para páginas abertas a todos (perfil, notificações…). */
export function moduloDaRota(pathname: string): ModuloId | null {
  const segmento = pathname.split("/").filter(Boolean)[0];
  return MODULOS.find((m) => m.id === segmento)?.id ?? null;
}

export function temAcesso(acessos: readonly string[], pathname: string): boolean {
  const modulo = moduloDaRota(pathname);
  return modulo === null || acessos.includes(modulo);
}

/** Primeira tela a que o utilizador pode entrar (usada para redireccionar). */
export function primeiraRota(acessos: readonly string[]): string {
  return MODULOS.find((m) => acessos.includes(m.id))?.href ?? "/perfil";
}

/** Módulos que o plano permite atribuir (durante o trial, todos). */
export function modulosPermitidosPeloPlano(plano: PlanoFeatures | null): ModuloId[] {
  return MODULOS.filter((m) => {
    if (m.id === "contas-pagar" || m.id === "contas-receber") return plano?.temContasFinanceiras ?? false;
    if (m.id === "relatorios") return plano?.temRelatoriosAvancados ?? false;
    if (m.id === "equipa") return plano?.temEquipa ?? false;
    return true;
  }).map((m) => m.id);
}
