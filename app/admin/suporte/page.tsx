"use client";

import {
  adminEmpresas,
  adminUtilizadores,
  diasRestantes,
  LABEL_PERFIL,
  initials,
  type AdminEmpresaItem,
  type AdminUtilizador,
} from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { ExternalLink, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type EstadoEmpresa = "ativa" | "trial" | "suspensa" | "expirada";

function EstadoBadge({ estado }: { estado: EstadoEmpresa }) {
  if (estado === "ativa")    return <span className="rounded-full bg-mint-soft px-2.5 py-0.5 text-xs font-semibold text-mint">Ativa</span>;
  if (estado === "trial")    return <span className="rounded-full bg-caramel-soft px-2.5 py-0.5 text-xs font-semibold text-caramel">Trial</span>;
  if (estado === "suspensa") return <span className="rounded-full bg-strawberry-soft px-2.5 py-0.5 text-xs font-semibold text-strawberry">Suspensa</span>;
  return <span className="rounded-full bg-[#f4f5f7] px-2.5 py-0.5 text-xs font-semibold text-muted">Expirada</span>;
}

export default function SuportePage() {
  const [empresas, setEmpresas] = useState<AdminEmpresaItem[]>([]);
  const [utilizadores, setUtilizadores] = useState<AdminUtilizador[]>([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState("");

  useEffect(() => {
    Promise.all([adminEmpresas.list(), adminUtilizadores.list()])
      .then(([e, u]) => { setEmpresas(e); setUtilizadores(u); })
      .catch(e => console.error(e instanceof ApiError ? e.message : "Erro"))
      .finally(() => setLoading(false));
  }, []);

  const resultados = useMemo(() => {
    if (busca.trim().length < 2) return null;
    const q = busca.toLowerCase();

    const empresasMatch = empresas.filter(e =>
      e.nome.toLowerCase().includes(q) ||
      e.responsavel.toLowerCase().includes(q) ||
      (e.email ?? "").toLowerCase().includes(q) ||
      e.telefone.toLowerCase().includes(q),
    );

    const utilizadoresMatch = utilizadores.filter(u =>
      (u.profile?.nome ?? "").toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q),
    );

    // Incluir empresas dos utilizadores encontrados que não estejam já nos resultados
    const empresasDeUtils = utilizadoresMatch
      .map(u => empresas.find(e => e.id === u.empresaId))
      .filter((e): e is AdminEmpresaItem => !!e && !empresasMatch.find(em => em.id === e.id));

    const todasEmpresas = [...empresasMatch, ...empresasDeUtils];

    return { empresas: todasEmpresas, utilizadores: utilizadoresMatch };
  }, [busca, empresas, utilizadores]);

  // Utilizadores por empresa
  function utisDeEmpresa(empresaId: string) {
    return utilizadores.filter(u => u.empresaId === empresaId);
  }

  return (
    <div className="space-y-4">
      <div className="card">
        <label className="flex items-center gap-3">
          <Search className="size-5 shrink-0 text-muted" strokeWidth={1.75} />
          <input
            type="search"
            autoFocus
            placeholder="Pesquisar empresa, responsável, email ou telefone…"
            value={busca}
            onChange={e => setBusca(e.target.value)}
            className="flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
          />
        </label>
        {busca.length > 0 && busca.length < 2 && (
          <p className="mt-3 text-xs text-muted">Escreve pelo menos 2 caracteres.</p>
        )}
      </div>

      {/* Estado inicial */}
      {resultados === null && !loading && (
        <div className="card py-12 text-center">
          <Search className="mx-auto mb-2 size-8 text-muted opacity-40" strokeWidth={1.5} />
          <p className="text-sm font-medium text-ink">Pesquisa rápida de suporte</p>
          <p className="mt-1 text-xs text-muted">
            {loading ? "A carregar dados…" : `${empresas.length} empresas · ${utilizadores.length} utilizadores carregados`}
          </p>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="card py-12 text-center text-sm text-muted animate-pulse">
          A carregar dados de suporte…
        </div>
      )}

      {/* Sem resultados */}
      {resultados && resultados.empresas.length === 0 && resultados.utilizadores.length === 0 && (
        <div className="card py-12 text-center text-sm text-muted">
          Nenhum resultado para "{busca}".
        </div>
      )}

      {/* Resultados */}
      {resultados && resultados.empresas.map(empresa => {
        const utils = utisDeEmpresa(empresa.id);
        const dias = diasRestantes(empresa.dataExpiracao);

        return (
          <div key={empresa.id} className="card space-y-4">
            {/* Cabeçalho */}
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-strawberry-soft text-xs font-bold text-strawberry">
                      {initials(empresa.nome)}
                    </span>
                    <h2 className="text-base font-semibold text-ink">{empresa.nome}</h2>
                  </div>
                  <EstadoBadge estado={empresa.estado as EstadoEmpresa} />
                </div>
                <p className="mt-0.5 truncate text-xs text-muted">
                  {empresa.responsavel} · {empresa.email}
                  {empresa.telefone && ` · ${empresa.telefone}`}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => alert("Em breve: sessão de suporte com token temporário.")}
                  className="flex items-center gap-1.5 rounded-full bg-[#f4f5f7] px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-[#ececee]"
                >
                  <ExternalLink className="size-3.5" strokeWidth={1.75} />
                  Entrar
                </button>
                <Link
                  href={`/admin/empresas/${empresa.id}`}
                  className="rounded-full bg-strawberry px-3 py-1.5 text-xs font-semibold text-white transition hover:brightness-110"
                >
                  Ver empresa
                </Link>
              </div>
            </div>

            {/* Resumo */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-[#f8f8f9] p-3">
                <p className="text-xs text-muted">Plano</p>
                <p className="font-semibold text-ink">{empresa.plano?.nome ?? empresa.planoId}</p>
              </div>
              <div className="rounded-xl bg-[#f8f8f9] p-3">
                <p className="text-xs text-muted">Expira</p>
                <p className={`font-semibold ${dias < 0 ? "text-muted" : dias <= 7 ? "text-strawberry" : "text-ink"}`}>
                  {dias < 0 ? `há ${Math.abs(dias)}d` : dias === 0 ? "Hoje" : `em ${dias}d`}
                </p>
              </div>
              <div className="rounded-xl bg-[#f8f8f9] p-3">
                <p className="text-xs text-muted">Utilizadores</p>
                <p className="font-semibold text-ink">{empresa.nUtilizadores ?? utils.length}</p>
              </div>
              <div className="rounded-xl bg-[#f8f8f9] p-3">
                <p className="text-xs text-muted">Criada</p>
                <p className="font-semibold text-ink">
                  {new Date(empresa.createdAt).toLocaleDateString("pt-MZ")}
                </p>
              </div>
            </div>

            {/* Utilizadores inline */}
            {utils.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-semibold text-muted">Utilizadores</p>
                <div className="space-y-1.5">
                  {utils.map(u => (
                    <div key={u.id} className="flex items-center gap-2 text-sm flex-wrap">
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[0.65rem] font-semibold ${
                        u.bloqueado ? "bg-strawberry-soft text-strawberry" : "bg-[#f4f5f7] text-muted"
                      }`}>
                        {LABEL_PERFIL[u.perfil]}
                      </span>
                      <span className={`font-medium ${u.bloqueado ? "text-muted line-through" : "text-ink"}`}>
                        {u.profile?.nome ?? "—"}
                      </span>
                      <span className="text-xs text-muted">{u.email}</span>
                      {u.ultimoAcesso && (
                        <span className="ml-auto text-xs text-muted">
                          {new Date(u.ultimoAcesso).toLocaleDateString("pt-MZ")}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
