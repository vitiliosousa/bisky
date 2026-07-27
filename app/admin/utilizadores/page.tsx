"use client";

import {
  adminUtilizadores,
  LABEL_PERFIL,
  initials,
  type AdminUtilizador,
} from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { Lock, Search, Unlock } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

export default function UtilizadoresPage() {
  const [utilizadores, setUtilizadores] = useState<AdminUtilizador[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [soBloqueados, setSoBloqueados] = useState(false);
  const [saving, setSaving] = useState(false);

  function carregar() {
    setLoading(true);
    adminUtilizadores.list()
      .then(setUtilizadores)
      .catch(e => setErro(e instanceof ApiError ? e.message : "Erro ao carregar."))
      .finally(() => setLoading(false));
  }

  useEffect(() => { carregar(); }, []);

  const filtrados = useMemo(() =>
    utilizadores.filter(u => {
      const q = busca.toLowerCase();
      const matchBusca = !busca ||
        (u.profile?.nome ?? "").toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.empresa?.nome ?? "").toLowerCase().includes(q);
      const matchBloqueado = !soBloqueados || u.bloqueado;
      return matchBusca && matchBloqueado;
    }).sort((a, b) => {
      if (a.bloqueado !== b.bloqueado) return a.bloqueado ? -1 : 1;
      return (a.profile?.nome ?? a.email).localeCompare(b.profile?.nome ?? b.email);
    }),
  [utilizadores, busca, soBloqueados]);

  async function toggleBloquear(u: AdminUtilizador) {
    if (!u.empresaId) return;
    const acao = u.bloqueado ? "Desbloquear" : "Bloquear";
    if (!confirm(`${acao} "${u.profile?.nome ?? u.email}"?`)) return;
    setSaving(true);
    try {
      await adminUtilizadores.update(u.empresaId, u.id, { bloqueado: !u.bloqueado });
      setUtilizadores(prev => prev.map(x => x.id === u.id ? { ...x, bloqueado: !u.bloqueado } : x));
    } catch (e) {
      alert(e instanceof ApiError ? e.message : "Erro.");
    } finally {
      setSaving(false);
    }
  }

  const nBloqueados = utilizadores.filter(u => u.bloqueado).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="search-pill w-full sm:flex-1" style={{ maxWidth: "none" }}>
          <Search className="size-4 shrink-0" strokeWidth={1.75} />
          <input
            type="search"
            placeholder="Pesquisar utilizador, email ou empresa…"
            value={busca}
            onChange={e => setBusca(e.target.value)}
          />
        </label>
        <button
          type="button"
          onClick={() => setSoBloqueados(v => !v)}
          className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            soBloqueados ? "bg-strawberry text-white" : "bg-[#f4f5f7] text-ink-soft hover:bg-[#ececee]"
          }`}
        >
          Bloqueados ({nBloqueados})
        </button>
      </div>

      <p className="text-xs text-muted">
        {loading ? "A carregar…" : `${filtrados.length} utilizadores · vista de suporte`}
      </p>

      {erro && (
        <div className="rounded-2xl bg-strawberry-soft px-4 py-3 text-sm text-strawberry">{erro}</div>
      )}

      {loading ? (
        <div className="card !p-0 overflow-hidden animate-pulse">
          {[0,1,2,3].map(i => (
            <div key={i} className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-0">
              <div className="size-8 rounded-full bg-[#f4f5f7]" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 w-32 rounded bg-[#f4f5f7]" />
                <div className="h-2.5 w-48 rounded bg-[#f4f5f7]" />
              </div>
            </div>
          ))}
        </div>
      ) : filtrados.length === 0 ? (
        <div className="card py-12 text-center text-sm text-muted">Nenhum utilizador encontrado.</div>
      ) : (
        <div className="card !p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-line bg-[#f8f8f9]">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-muted">Utilizador</th>
                  <th className="px-3 py-3 text-left text-xs font-semibold text-muted">Empresa</th>
                  <th className="px-3 py-3 text-left text-xs font-semibold text-muted">Perfil</th>
                  <th className="px-3 py-3 text-left text-xs font-semibold text-muted">Último acesso</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtrados.map(u => (
                  <tr key={u.id} className={`transition hover:bg-[#f8f8f9] ${u.bloqueado ? "opacity-60" : ""}`}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          u.bloqueado ? "bg-[#f4f5f7] text-muted" : "bg-strawberry-soft text-strawberry"
                        }`}>
                          {initials(u.profile?.nome ?? u.email)}
                        </span>
                        <div>
                          <p className={`font-semibold text-ink ${u.bloqueado ? "line-through" : ""}`}>
                            {u.profile?.nome ?? "—"}
                          </p>
                          <p className="text-xs text-muted">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      {u.empresa ? (
                        <Link href={`/admin/empresas/${u.empresa.id}`} className="text-strawberry hover:underline text-xs">
                          {u.empresa.nome}
                        </Link>
                      ) : "—"}
                    </td>
                    <td className="px-3 py-3 text-xs text-muted">{LABEL_PERFIL[u.perfil]}</td>
                    <td className="px-3 py-3 text-xs text-muted">
                      {u.ultimoAcesso
                        ? new Date(u.ultimoAcesso).toLocaleDateString("pt-MZ")
                        : "Nunca"}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          title={u.bloqueado ? "Desbloquear" : "Bloquear"}
                          onClick={() => toggleBloquear(u)}
                          disabled={saving || !u.empresaId}
                          className="flex size-8 items-center justify-center rounded-full text-muted transition hover:bg-[#f4f5f7] hover:text-ink disabled:opacity-40"
                        >
                          {u.bloqueado
                            ? <Unlock className="size-3.5" strokeWidth={1.75} />
                            : <Lock className="size-3.5" strokeWidth={1.75} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
