"use client";

import {
  adminEmpresas,
  diasRestantes,
  urgenciaEmpresa,
  LABEL_ESTADO,
  initials,
  type AdminEmpresaItem,
  type EstadoEmpresa,
} from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { Plus, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

function EstadoBadge({ estado }: { estado: EstadoEmpresa }) {
  if (estado === "ativa")    return <span className="rounded-full bg-mint-soft px-2.5 py-0.5 text-xs font-semibold text-mint">Ativa</span>;
  if (estado === "trial")    return <span className="rounded-full bg-caramel-soft px-2.5 py-0.5 text-xs font-semibold text-caramel">Trial</span>;
  if (estado === "suspensa") return <span className="rounded-full bg-strawberry-soft px-2.5 py-0.5 text-xs font-semibold text-strawberry">Suspensa</span>;
  return <span className="rounded-full bg-[#f4f5f7] px-2.5 py-0.5 text-xs font-semibold text-muted">Expirada</span>;
}

const FILTROS: { key: EstadoEmpresa | "todas"; label: string }[] = [
  { key: "todas",    label: "Todas"    },
  { key: "ativa",    label: "Activas"  },
  { key: "trial",    label: "Trial"    },
  { key: "suspensa", label: "Suspensas"},
  { key: "expirada", label: "Expiradas"},
];

export default function EmpresasPage() {
  const router = useRouter();
  const [empresas, setEmpresas] = useState<AdminEmpresaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<EstadoEmpresa | "todas">("todas");

  useEffect(() => {
    adminEmpresas.list()
      .then(setEmpresas)
      .catch(e => setErro(e instanceof ApiError ? e.message : "Erro ao carregar."))
      .finally(() => setLoading(false));
  }, []);

  const contagens = useMemo(() => {
    const c: Record<string, number> = { todas: empresas.length };
    for (const e of empresas) c[e.estado] = (c[e.estado] ?? 0) + 1;
    return c;
  }, [empresas]);

  const filtradas = useMemo(() =>
    empresas
      .filter(e => {
        const q = busca.toLowerCase();
        const matchBusca = !busca ||
          e.nome.toLowerCase().includes(q) ||
          (e.email ?? "").toLowerCase().includes(q) ||
          e.responsavel.toLowerCase().includes(q);
        const matchFiltro = filtro === "todas" || e.estado === filtro;
        return matchBusca && matchFiltro;
      })
      .sort((a, b) => urgenciaEmpresa(a) - urgenciaEmpresa(b)),
  [empresas, busca, filtro]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">
          {loading ? "A carregar…" : `${empresas.length} empresas registadas`}
        </p>
        <Link
          href="/admin/empresas/novo"
          className="inline-flex items-center gap-2 rounded-full bg-strawberry px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
        >
          <Plus className="size-4" strokeWidth={2} />
          <span className="hidden sm:inline">Nova empresa</span>
          <span className="sm:hidden">Nova</span>
        </Link>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="search-pill w-full sm:flex-1" style={{ maxWidth: "none" }}>
          <Search className="size-4 shrink-0" strokeWidth={1.75} />
          <input
            type="search"
            placeholder="Pesquisar empresa, responsável ou email…"
            value={busca}
            onChange={e => setBusca(e.target.value)}
          />
        </label>
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]">
          {FILTROS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setFiltro(key)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                filtro === key ? "bg-strawberry text-white" : "bg-[#f4f5f7] text-ink-soft hover:bg-[#ececee]"
              }`}
            >
              {label}
              {contagens[key] !== undefined && (
                <span className="ml-1 opacity-70">({contagens[key]})</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Erro */}
      {erro && (
        <div className="rounded-2xl bg-strawberry-soft px-4 py-3 text-sm text-strawberry">{erro}</div>
      )}

      {/* Skeleton */}
      {loading && (
        <div className="card !p-0 overflow-hidden animate-pulse">
          {[0,1,2,3].map(i => (
            <div key={i} className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-0">
              <div className="size-8 rounded-full bg-[#f4f5f7]" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 w-32 rounded bg-[#f4f5f7]" />
                <div className="h-2.5 w-24 rounded bg-[#f4f5f7]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lista */}
      {!loading && (
        filtradas.length === 0 ? (
          <div className="card py-12 text-center text-sm text-muted">
            {busca || filtro !== "todas" ? "Nenhuma empresa encontrada." : "Ainda não há empresas."}
          </div>
        ) : (
          <div className="card !p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-sm">
                <thead>
                  <tr className="border-b border-line bg-[#f8f8f9]">
                    <th className="px-5 py-3 text-left text-xs font-semibold text-muted">Empresa</th>
                    <th className="px-3 py-3 text-left text-xs font-semibold text-muted">Plano</th>
                    <th className="px-3 py-3 text-left text-xs font-semibold text-muted">Estado</th>
                    <th className="px-3 py-3 text-left text-xs font-semibold text-muted">Expira</th>
                    <th className="px-3 py-3 text-center text-xs font-semibold text-muted">Util.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtradas.map(e => {
                    const dias = diasRestantes(e.dataExpiracao);
                    return (
                      <tr
                        key={e.id}
                        onClick={() => router.push(`/admin/empresas/${e.id}`)}
                        className="cursor-pointer transition hover:bg-[#f4f5f7]"
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                              e.estado === "ativa" ? "bg-strawberry-soft text-strawberry" :
                              e.estado === "trial" ? "bg-caramel-soft text-caramel" :
                              e.estado === "suspensa" ? "bg-strawberry-soft text-strawberry" :
                              "bg-[#f4f5f7] text-muted"
                            }`}>
                              {initials(e.nome)}
                            </span>
                            <div className="min-w-0">
                              <p className="font-semibold text-ink truncate">{e.nome}</p>
                              <p className="text-xs text-muted truncate">{e.responsavel}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-muted">{e.plano?.nome ?? e.planoId}</td>
                        <td className="px-3 py-3"><EstadoBadge estado={e.estado} /></td>
                        <td className="px-3 py-3">
                          <span className={`text-xs font-semibold ${
                            e.estado === "expirada" || dias < 0 ? "text-muted" :
                            dias <= 3 ? "text-strawberry" :
                            dias <= 7 ? "text-caramel" : "text-ink"
                          }`}>
                            {dias < 0 ? `há ${Math.abs(dias)}d` : dias === 0 ? "Hoje" : `${dias}d`}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-center text-muted">{e.nUtilizadores ?? 0}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}
    </div>
  );
}
