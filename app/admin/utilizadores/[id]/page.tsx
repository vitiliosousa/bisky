"use client";

import { adminUtilizadores, adminEmpresas, LABEL_PERFIL, initials, type AdminUtilizador, type AdminEmpresaItem } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { ArrowRight, Loader2, Lock, Unlock } from "lucide-react";
import Link from "next/link";
import { use, useEffect, useState } from "react";

export default function UtilizadorDetalhe({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const [utilizador, setUtilizador] = useState<AdminUtilizador | null>(null);
  const [empresa, setEmpresa] = useState<AdminEmpresaItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    adminUtilizadores.list()
      .then(lista => {
        const u = lista.find(x => x.id === id) ?? null;
        setUtilizador(u);
        if (u?.empresaId) {
          return adminEmpresas.list().then(empresas => {
            setEmpresa(empresas.find(e => e.id === u.empresaId) ?? null);
          });
        }
      })
      .catch(e => setErro(e instanceof ApiError ? e.message : "Erro ao carregar."))
      .finally(() => setLoading(false));
  }, [id]);

  async function toggleBloquear() {
    if (!utilizador?.empresaId) return;
    setSaving(true);
    try {
      const updated = await adminUtilizadores.update(utilizador.empresaId, utilizador.id, {
        bloqueado: !utilizador.bloqueado,
      });
      setUtilizador(updated);
    } catch (e) {
      setErro(e instanceof ApiError ? e.message : "Erro.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="card max-w-lg animate-pulse space-y-4">
        <div className="h-5 w-40 rounded bg-[#f4f5f7]" />
        <div className="h-4 w-32 rounded bg-[#f4f5f7]" />
      </div>
    );
  }

  if (!utilizador) {
    return (
      <div className="card max-w-lg py-16 text-center">
        <p className="text-sm font-semibold text-ink">Utilizador não encontrado.</p>
        {erro && <p className="mt-1 text-xs text-strawberry">{erro}</p>}
        <Link href="/admin/utilizadores" className="mt-3 inline-block text-sm text-strawberry hover:underline">
          Voltar à lista
        </Link>
      </div>
    );
  }

  return (
    <div className="card max-w-lg space-y-5">
      {erro && <p className="text-xs text-strawberry">{erro}</p>}

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={`flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
            utilizador.bloqueado ? "bg-[#f4f5f7] text-muted" : "bg-strawberry-soft text-strawberry"
          }`}>
            {initials(utilizador.profile?.nome ?? utilizador.email)}
          </span>
          <div>
            <h2 className={`text-base font-semibold ${utilizador.bloqueado ? "text-muted line-through" : "text-ink"}`}>
              {utilizador.profile?.nome ?? "—"}
            </h2>
            <p className="text-xs text-muted">{utilizador.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleBloquear}
          disabled={saving || !utilizador.empresaId}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition disabled:opacity-40 ${
            utilizador.bloqueado
              ? "bg-mint-soft text-mint hover:bg-mint/20"
              : "bg-strawberry-soft text-strawberry hover:bg-strawberry/20"
          }`}
        >
          {saving
            ? <Loader2 className="size-3.5 animate-spin" strokeWidth={2} />
            : utilizador.bloqueado
              ? <><Unlock className="size-3.5" strokeWidth={1.75} /> Desbloquear</>
              : <><Lock className="size-3.5" strokeWidth={1.75} /> Bloquear</>}
        </button>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl bg-[#f8f8f9] p-3">
          <dt className="text-xs text-muted">Perfil</dt>
          <dd className="font-semibold text-ink">{LABEL_PERFIL[utilizador.perfil]}</dd>
        </div>
        <div className="rounded-xl bg-[#f8f8f9] p-3">
          <dt className="text-xs text-muted">Último acesso</dt>
          <dd className="font-semibold text-ink">
            {utilizador.ultimoAcesso
              ? new Date(utilizador.ultimoAcesso).toLocaleDateString("pt-MZ")
              : "Nunca"}
          </dd>
        </div>
        <div className="rounded-xl bg-[#f8f8f9] p-3">
          <dt className="text-xs text-muted">Registado em</dt>
          <dd className="font-semibold text-ink">
            {new Date(utilizador.createdAt).toLocaleDateString("pt-MZ")}
          </dd>
        </div>
        <div className="rounded-xl bg-[#f8f8f9] p-3">
          <dt className="text-xs text-muted">Estado</dt>
          <dd className={`font-semibold ${utilizador.bloqueado ? "text-strawberry" : "text-mint"}`}>
            {utilizador.bloqueado ? "Bloqueado" : "Activo"}
          </dd>
        </div>
      </dl>

      <p className="text-xs text-muted">
        A gestão de utilizadores (senha, perfil, eliminação) é feita ao nível da empresa.
      </p>

      {empresa ? (
        <Link
          href={`/admin/empresas/${empresa.id}`}
          className="flex items-center justify-between rounded-2xl border border-line p-4 transition hover:bg-[#f8f8f9]"
        >
          <div>
            <p className="text-sm font-semibold text-ink">{empresa.nome}</p>
            <p className="text-xs text-muted">{empresa.email}</p>
          </div>
          <ArrowRight className="size-4 shrink-0 text-muted" strokeWidth={1.75} />
        </Link>
      ) : (
        <p className="text-xs text-muted">Sem empresa associada.</p>
      )}

      <div className="pt-1">
        <Link href="/admin/utilizadores" className="text-sm text-strawberry hover:underline">
          ← Voltar à lista
        </Link>
      </div>
    </div>
  );
}
