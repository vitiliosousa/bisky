"use client";

import { dataLocal } from "@/lib/format";
import {
  adminEmpresas,
  diasRestantes,
  LABEL_ESTADO,
  initials,
  type AdminEmpresaItem,
  type EstadoEmpresa,
} from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { CalendarDays, Loader2, Search, ShieldAlert, ShieldCheck, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";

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

function ModalRenovar({ empresa, onClose, onSaved }: {
  empresa: AdminEmpresaItem;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const dataAtual = empresa.dataExpiracao
    ? dataLocal(new Date(empresa.dataExpiracao))
    : "";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    setSaving(true);
    const fd = new FormData(e.currentTarget);
    try {
      await adminEmpresas.update(empresa.id, {
        dataExpiracao: fd.get("dataExpiracao") as string,
        estado: "ativa",
      });
      onSaved();
      onClose();
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : "Erro ao renovar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative z-10 w-full max-w-sm rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-base font-semibold text-ink">Renovar acesso</h2>
            <p className="text-xs text-muted">{empresa.nome}</p>
          </div>
          <button type="button" onClick={onClose} className="flex size-8 items-center justify-center rounded-full text-muted transition hover:bg-[#f4f5f7]">
            <X className="size-4" strokeWidth={1.75} />
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">Nova data de expiração *</label>
            <input name="dataExpiracao" type="date" required className="field" defaultValue={dataAtual} />
          </div>
          {erro && <p className="text-xs text-strawberry">{erro}</p>}
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose} className="flex-1 rounded-full border border-line py-2.5 text-sm font-medium text-muted transition hover:bg-[#f4f5f7]">
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="flex-1 rounded-full bg-strawberry py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60">
              {saving ? <Loader2 className="mx-auto size-4 animate-spin" strokeWidth={2} /> : "Renovar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ActivecoesPage() {
  const [empresas, setEmpresas] = useState<AdminEmpresaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<EstadoEmpresa | "todas">("todas");
  const [modalRenovar, setModalRenovar] = useState<AdminEmpresaItem | null>(null);

  function carregar() {
    return adminEmpresas.list()
      .then(setEmpresas)
      .catch(e => setErro(e instanceof ApiError ? e.message : "Erro ao carregar."));
  }

  useEffect(() => {
    carregar().finally(() => setLoading(false));
  }, []);

  const filtradas = useMemo(() =>
    empresas
      .filter(e => {
        const q = busca.toLowerCase();
        const matchBusca = !busca ||
          e.nome.toLowerCase().includes(q) ||
          e.responsavel.toLowerCase().includes(q) ||
          (e.email ?? "").toLowerCase().includes(q);
        const matchFiltro = filtro === "todas" || e.estado === filtro;
        return matchBusca && matchFiltro;
      })
      .sort((a, b) => diasRestantes(a.dataExpiracao) - diasRestantes(b.dataExpiracao)),
  [empresas, busca, filtro]);

  async function suspender(e: AdminEmpresaItem) {
    if (!confirm(`Suspender acesso de "${e.nome}"?`)) return;
    setSaving(true);
    try {
      await adminEmpresas.update(e.id, { estado: "suspensa" });
      await carregar();
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : "Erro.");
    } finally {
      setSaving(false);
    }
  }

  async function reativar(e: AdminEmpresaItem) {
    setSaving(true);
    try {
      await adminEmpresas.update(e.id, { estado: "ativa" });
      await carregar();
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : "Erro.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="search-pill w-full sm:flex-1" style={{ maxWidth: "none" }}>
          <Search className="size-4 shrink-0" strokeWidth={1.75} />
          <input
            type="search"
            placeholder="Pesquisar empresa…"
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
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-muted">
        {loading ? "A carregar…" : `${filtradas.length} empresas`}
      </p>

      {erro && (
        <div className="rounded-2xl bg-strawberry-soft px-4 py-3 text-sm text-strawberry">{erro}</div>
      )}

      {loading ? (
        <div className="card !p-0 overflow-hidden animate-pulse">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-0">
              <div className="size-8 rounded-full bg-[#f4f5f7]" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 w-32 rounded bg-[#f4f5f7]" />
                <div className="h-2.5 w-24 rounded bg-[#f4f5f7]" />
              </div>
            </div>
          ))}
        </div>
      ) : filtradas.length === 0 ? (
        <div className="card py-12 text-center text-sm text-muted">Nenhuma empresa encontrada.</div>
      ) : (
        <div className="card !p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-line bg-[#f8f8f9]">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-muted">Empresa</th>
                  <th className="px-3 py-3 text-left text-xs font-semibold text-muted">Plano</th>
                  <th className="px-3 py-3 text-left text-xs font-semibold text-muted">Expira</th>
                  <th className="px-3 py-3 text-left text-xs font-semibold text-muted">Estado</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold text-muted">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtradas.map(e => {
                  const dias = diasRestantes(e.dataExpiracao);
                  return (
                    <tr key={e.id} className="transition hover:bg-[#f8f8f9]">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-strawberry-soft text-[0.65rem] font-bold text-strawberry">
                            {initials(e.nome)}
                          </span>
                          <div className="min-w-0">
                            <Link href={`/admin/empresas/${e.id}`} className="block truncate font-semibold text-ink hover:text-strawberry">
                              {e.nome}
                            </Link>
                            <p className="truncate text-xs text-muted">{e.responsavel}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-xs text-muted">{e.plano?.nome ?? e.planoId}</td>
                      <td className="px-3 py-3">
                        <p className={`text-xs font-semibold ${dias < 0 ? "text-muted" : dias <= 3 ? "text-strawberry" : dias <= 7 ? "text-caramel" : "text-ink"}`}>
                          {new Date(e.dataExpiracao).toLocaleDateString("pt-MZ")}
                        </p>
                        <p className={`text-[0.65rem] ${dias < 0 ? "text-muted" : dias <= 3 ? "text-strawberry" : "text-muted"}`}>
                          {dias < 0 ? `expirou há ${Math.abs(dias)}d` : dias === 0 ? "Hoje!" : `${dias}d restantes`}
                        </p>
                      </td>
                      <td className="px-3 py-3"><EstadoBadge estado={e.estado} /></td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            title="Renovar validade"
                            onClick={() => setModalRenovar(e)}
                            disabled={saving}
                            className="flex size-8 items-center justify-center rounded-full text-muted transition hover:bg-[#f4f5f7] hover:text-ink disabled:opacity-40"
                          >
                            <CalendarDays className="size-3.5" strokeWidth={1.75} />
                          </button>
                          {e.estado === "suspensa" ? (
                            <button
                              type="button"
                              title="Reativar"
                              onClick={() => reativar(e)}
                              disabled={saving}
                              className="flex size-8 items-center justify-center rounded-full text-muted transition hover:bg-mint-soft hover:text-mint disabled:opacity-40"
                            >
                              <ShieldCheck className="size-3.5" strokeWidth={1.75} />
                            </button>
                          ) : e.estado !== "expirada" && (
                            <button
                              type="button"
                              title="Suspender"
                              onClick={() => suspender(e)}
                              disabled={saving}
                              className="flex size-8 items-center justify-center rounded-full text-muted transition hover:bg-strawberry-soft hover:text-strawberry disabled:opacity-40"
                            >
                              <ShieldAlert className="size-3.5" strokeWidth={1.75} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalRenovar && (
        <ModalRenovar
          empresa={modalRenovar}
          onClose={() => setModalRenovar(null)}
          onSaved={() => { carregar(); setModalRenovar(null); }}
        />
      )}
    </div>
  );
}
