"use client";

import { dataLocal } from "@/lib/format";
import {
  adminAuditoria,
  LABEL_AUDITORIA,
  type AdminAuditoriaItem,
  type TipoAuditoria,
} from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const GRUPOS: { key: "todos" | "acesso" | "utilizadores" | "suporte"; label: string; tipos: TipoAuditoria[] }[] = [
  { key: "todos", label: "Todos", tipos: [] },
  {
    key: "acesso",
    label: "Acesso",
    tipos: ["empresa_criada", "empresa_suspensa", "empresa_reativada", "empresa_expirada", "plano_alterado", "acesso_renovado", "validade_alterada"],
  },
  {
    key: "utilizadores",
    label: "Utilizadores",
    tipos: ["utilizador_criado", "utilizador_bloqueado", "utilizador_desbloqueado", "senha_redefinida"],
  },
  {
    key: "suporte",
    label: "Suporte",
    tipos: ["sessao_suporte_iniciada", "sessao_suporte_terminada"],
  },
];

function iconeTipo(tipo: TipoAuditoria): string {
  if (tipo === "empresa_criada")           return "🏢";
  if (tipo === "empresa_suspensa")         return "🔴";
  if (tipo === "empresa_reativada")        return "🟢";
  if (tipo === "empresa_expirada")         return "⏰";
  if (tipo === "plano_alterado")           return "📋";
  if (tipo === "acesso_renovado")          return "✅";
  if (tipo === "validade_alterada")        return "📅";
  if (tipo === "utilizador_criado")        return "👤";
  if (tipo === "utilizador_bloqueado")     return "🔒";
  if (tipo === "utilizador_desbloqueado")  return "🔓";
  if (tipo === "senha_redefinida")         return "🔑";
  if (tipo === "sessao_suporte_iniciada")  return "👁️";
  if (tipo === "sessao_suporte_terminada") return "👋";
  return "📝";
}

function fmtData(iso: string) {
  return new Date(iso).toLocaleDateString("pt-MZ", { day: "2-digit", month: "long", year: "numeric" });
}

function fmtHora(iso: string) {
  return new Date(iso).toLocaleTimeString("pt-MZ", { hour: "2-digit", minute: "2-digit" });
}

export default function AuditoriaPage() {
  const [logs, setLogs] = useState<AdminAuditoriaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [grupo, setGrupo] = useState<"todos" | "acesso" | "utilizadores" | "suporte">("todos");

  useEffect(() => {
    adminAuditoria.list()
      .then(setLogs)
      .catch(e => setErro(e instanceof ApiError ? e.message : "Erro ao carregar."))
      .finally(() => setLoading(false));
  }, []);

  const filtrados = useMemo(() => {
    const tiposFiltro = GRUPOS.find(g => g.key === grupo)?.tipos ?? [];
    return logs.filter(log => {
      const q = busca.toLowerCase();
      const matchBusca = !busca ||
        log.descricao.toLowerCase().includes(q) ||
        (LABEL_AUDITORIA[log.tipo] ?? "").toLowerCase().includes(q) ||
        (log.empresa?.nome ?? "").toLowerCase().includes(q);
      const matchGrupo = grupo === "todos" || tiposFiltro.includes(log.tipo);
      return matchBusca && matchGrupo;
    });
  }, [logs, busca, grupo]);

  const porData = useMemo(() => {
    const grupos: Record<string, AdminAuditoriaItem[]> = {};
    for (const log of filtrados) {
      const data = dataLocal(new Date(log.dataHora));
      if (!grupos[data]) grupos[data] = [];
      grupos[data].push(log);
    }
    return Object.entries(grupos).sort(([a], [b]) => b.localeCompare(a));
  }, [filtrados]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="search-pill w-full sm:flex-1" style={{ maxWidth: "none" }}>
          <Search className="size-4 shrink-0" strokeWidth={1.75} />
          <input
            type="search"
            placeholder="Pesquisar em actividade…"
            value={busca}
            onChange={e => setBusca(e.target.value)}
          />
        </label>
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]">
          {GRUPOS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setGrupo(key)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                grupo === key ? "bg-strawberry text-white" : "bg-[#f4f5f7] text-ink-soft hover:bg-[#ececee]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-muted">
        {loading ? "A carregar…" : `${filtrados.length} registos`}
      </p>

      {erro && (
        <div className="rounded-2xl bg-strawberry-soft px-4 py-3 text-sm text-strawberry">{erro}</div>
      )}

      {loading ? (
        <div className="card !p-0 overflow-hidden animate-pulse">
          {[0, 1, 2, 3, 4].map(i => (
            <div key={i} className="flex items-start gap-3 border-b border-line px-5 py-3.5 last:border-0">
              <div className="mt-0.5 size-5 rounded bg-[#f4f5f7]" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 w-40 rounded bg-[#f4f5f7]" />
                <div className="h-2.5 w-64 rounded bg-[#f4f5f7]" />
              </div>
            </div>
          ))}
        </div>
      ) : porData.length === 0 ? (
        <div className="card py-12 text-center text-sm text-muted">Nenhuma actividade encontrada.</div>
      ) : (
        <div className="space-y-4">
          {porData.map(([data, entries]) => (
            <div key={data}>
              <p className="mb-2 text-xs font-semibold text-muted">{fmtData(data)}</p>
              <div className="card !p-0 overflow-hidden">
                <ul className="divide-y divide-line">
                  {entries.map(log => (
                    <li key={log.id} className="flex items-start gap-3 px-5 py-3.5">
                      <span className="mt-0.5 shrink-0 text-base leading-none">{iconeTipo(log.tipo)}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-ink">
                          {LABEL_AUDITORIA[log.tipo] ?? log.tipo}
                        </p>
                        <p className="text-xs text-muted">{log.descricao}</p>
                        {log.empresa && (
                          <Link
                            href={`/admin/empresas/${log.empresa.id}`}
                            className="text-[0.65rem] font-medium text-strawberry hover:underline"
                          >
                            {log.empresa.nome}
                          </Link>
                        )}
                      </div>
                      <span className="shrink-0 text-[0.65rem] text-muted whitespace-nowrap">
                        {fmtHora(log.dataHora)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
