"use client";

import {
  adminEmpresas,
  adminAuditoria,
  adminPlanos,
  diasRestantes,
  urgenciaEmpresa,
  LABEL_ESTADO,
  LABEL_AUDITORIA,
  initials,
  type AdminEmpresaItem,
  type AdminAuditoriaItem,
  type AdminPlano,
} from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { AlertTriangle, Building2, Clock, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

function EstadoBadge({ estado }: { estado: string }) {
  if (estado === "ativa")    return <span className="rounded-full bg-mint-soft px-2 py-0.5 text-[0.7rem] font-semibold text-mint">Ativa</span>;
  if (estado === "trial")    return <span className="rounded-full bg-caramel-soft px-2 py-0.5 text-[0.7rem] font-semibold text-caramel">Trial</span>;
  if (estado === "suspensa") return <span className="rounded-full bg-strawberry-soft px-2 py-0.5 text-[0.7rem] font-semibold text-strawberry">Suspensa</span>;
  return <span className="rounded-full bg-[#f4f5f7] px-2 py-0.5 text-[0.7rem] font-semibold text-muted">Expirada</span>;
}

export default function AdminDashboardPage() {
  const [empresas, setEmpresas] = useState<AdminEmpresaItem[]>([]);
  const [auditoria, setAuditoria] = useState<AdminAuditoriaItem[]>([]);
  const [planos, setPlanos] = useState<AdminPlano[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      adminEmpresas.list(),
      adminAuditoria.list(),
      adminPlanos.list(),
    ])
      .then(([e, a, p]) => {
        setEmpresas(e);
        setAuditoria(a);
        setPlanos(p);
      })
      .catch(e => setErro(e instanceof ApiError ? e.message : "Erro ao carregar."))
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => ({
    total: empresas.length,
    ativas: empresas.filter(e => e.estado === "ativa").length,
    trial: empresas.filter(e => e.estado === "trial").length,
    suspensas: empresas.filter(e => e.estado === "suspensa").length,
    expiradas: empresas.filter(e => e.estado === "expirada").length,
    totalUtilizadores: empresas.reduce((s, e) => s + (e.nUtilizadores ?? 0), 0),
  }), [empresas]);

  const urgentes = useMemo(() =>
    empresas
      .filter(e => {
        if (e.estado === "suspensa" || e.estado === "expirada") return true;
        return diasRestantes(e.dataExpiracao) <= 7;
      })
      .sort((a, b) => urgenciaEmpresa(a) - urgenciaEmpresa(b))
      .slice(0, 6),
  [empresas]);

  const recenteAuditoria = useMemo(() => auditoria.slice(0, 6), [auditoria]);

  if (loading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[0,1,2,3].map(i => <div key={i} className="card h-24 !p-4 bg-[#f4f5f7]" />)}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card h-64 bg-[#f4f5f7]" />
          <div className="card h-64 bg-[#f4f5f7]" />
        </div>
      </div>
    );
  }

  if (erro) {
    return <div className="card py-12 text-center text-sm text-strawberry">{erro}</div>;
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Link
          href="/admin/empresas/novo"
          className="inline-flex items-center gap-2 rounded-full bg-strawberry px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
        >
          <Plus className="size-4" strokeWidth={2} />
          Nova empresa
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="card flex flex-col gap-2 !p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted">Total empresas</p>
            <span className="flex size-7 items-center justify-center rounded-full bg-strawberry-soft text-strawberry">
              <Building2 className="size-3.5" strokeWidth={1.75} />
            </span>
          </div>
          <p className="text-3xl font-semibold tracking-tight text-ink">{stats.total}</p>
          <p className="text-xs text-muted">{stats.totalUtilizadores} utilizadores</p>
        </div>

        <div className="card flex flex-col gap-2 !p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted">Activas</p>
            <span className="flex size-7 items-center justify-center rounded-full bg-mint-soft text-mint">
              <Building2 className="size-3.5" strokeWidth={1.75} />
            </span>
          </div>
          <p className="text-3xl font-semibold tracking-tight text-mint">{stats.ativas}</p>
        </div>

        <div className="card flex flex-col gap-2 !p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted">Trial</p>
            <span className="flex size-7 items-center justify-center rounded-full bg-caramel-soft text-caramel">
              <Clock className="size-3.5" strokeWidth={1.75} />
            </span>
          </div>
          <p className="text-3xl font-semibold tracking-tight text-caramel">{stats.trial}</p>
        </div>

        <div className="card flex flex-col gap-2 !p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted">Problemas</p>
            <span className="flex size-7 items-center justify-center rounded-full bg-strawberry-soft text-strawberry">
              <AlertTriangle className="size-3.5" strokeWidth={1.75} />
            </span>
          </div>
          <p className="text-3xl font-semibold tracking-tight text-strawberry">
            {stats.suspensas + stats.expiradas}
          </p>
          <p className="text-xs text-muted">{stats.suspensas} susp. · {stats.expiradas} exp.</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Requer atenção */}
        <div className="card">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-ink">Requer atenção</h2>
              <p className="text-xs text-muted">Suspensas, expiradas ou a expirar em 7 dias</p>
            </div>
            <Link href="/admin/empresas" className="text-xs font-semibold text-strawberry hover:underline">
              Ver todas
            </Link>
          </div>

          {urgentes.length === 0 ? (
            <p className="rounded-2xl bg-[#f4f5f7] px-4 py-6 text-center text-sm text-muted">
              Tudo em ordem.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {urgentes.map(e => {
                const dias = diasRestantes(e.dataExpiracao);
                return (
                  <li key={e.id}>
                    <Link href={`/admin/empresas/${e.id}`} className="flex items-center gap-3 py-3 transition hover:opacity-75">
                      <span className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        e.estado === "suspensa" ? "bg-strawberry-soft text-strawberry" :
                        e.estado === "expirada" ? "bg-[#f4f5f7] text-muted" :
                        "bg-caramel-soft text-caramel"
                      }`}>
                        {initials(e.nome)}
                      </span>
                      <span className="min-w-0 flex-1 overflow-hidden">
                        <span className="block truncate text-sm font-semibold text-ink">{e.nome}</span>
                        <span className="block truncate text-xs text-muted">{e.plano?.nome} · {LABEL_ESTADO[e.estado]}</span>
                      </span>
                      <span className={`shrink-0 text-xs font-semibold ${
                        e.estado === "suspensa" ? "text-strawberry" :
                        e.estado === "expirada" ? "text-muted" :
                        dias <= 3 ? "text-strawberry" : "text-caramel"
                      }`}>
                        {e.estado === "suspensa" ? "Suspensa" :
                         e.estado === "expirada" ? `há ${Math.abs(dias)}d` :
                         dias === 0 ? "Hoje!" : `${dias}d`}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Auditoria recente */}
        <div className="card">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-ink">Actividade recente</h2>
              <p className="text-xs text-muted">Últimas acções no sistema</p>
            </div>
            <Link href="/admin/auditoria" className="text-xs font-semibold text-strawberry hover:underline">
              Ver tudo
            </Link>
          </div>
          {recenteAuditoria.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">Sem actividade recente.</p>
          ) : (
            <ul className="divide-y divide-line">
              {recenteAuditoria.map(log => (
                <li key={log.id} className="flex items-start gap-3 py-3">
                  <span className="mt-0.5 size-2 shrink-0 rounded-full bg-strawberry-soft ring-2 ring-white" />
                  <span className="min-w-0 flex-1 overflow-hidden">
                    <span className="block truncate text-xs font-semibold text-ink">
                      {LABEL_AUDITORIA[log.tipo] ?? log.tipo}
                    </span>
                    <span className="block truncate text-xs text-muted">{log.descricao}</span>
                    {log.empresa && (
                      <Link href={`/admin/empresas/${log.empresa.id}`} className="block truncate text-[0.65rem] text-strawberry hover:underline">
                        {log.empresa.nome}
                      </Link>
                    )}
                  </span>
                  <span className="shrink-0 text-[0.65rem] text-muted whitespace-nowrap">
                    {new Date(log.dataHora).toLocaleTimeString("pt-MZ", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Distribuição por plano */}
        <div className="card lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">Distribuição por plano</h2>
            <Link href="/admin/planos" className="text-xs font-semibold text-strawberry hover:underline">
              Gerir planos
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {planos.map(plano => {
              const count = empresas.filter(e => e.planoId === plano.id && e.estado !== "expirada").length;
              return (
                <div key={plano.id} className="rounded-2xl bg-[#f8f8f9] p-4">
                  <p className="truncate text-sm font-semibold text-ink">{plano.nome}</p>
                  <p className="mt-1 text-2xl font-bold text-strawberry">{count}</p>
                  <p className="text-xs text-muted">empresas activas</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
