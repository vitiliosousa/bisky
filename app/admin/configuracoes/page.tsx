"use client";

import { adminConfiguracoes, adminPlanos, type AdminConfig, type AdminPlano } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { mzn } from "@/lib/format";
import { Check, Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

export default function AdminConfiguracoesPage() {
  const [config, setConfig] = useState<AdminConfig | null>(null);
  const [planos, setPlanos] = useState<AdminPlano[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([adminConfiguracoes.get(), adminPlanos.list()])
      .then(([c, p]) => { setConfig(c); setPlanos(p); })
      .catch(e => setErro(e instanceof ApiError ? e.message : "Erro ao carregar."))
      .finally(() => setLoading(false));
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    setSaving(true);
    const fd = new FormData(e.currentTarget);
    try {
      const updated = await adminConfiguracoes.update({
        nomeSistema: fd.get("nomeSistema") as string,
        emailSuporte: fd.get("emailSuporte") as string,
        diasAviso: Number(fd.get("diasAviso")),
      });
      setConfig(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : "Erro ao guardar.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="card h-40 bg-[#f4f5f7]" />
        <div className="card h-32 bg-[#f4f5f7]" />
        <div className="card h-28 bg-[#f4f5f7]" />
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {erro && (
        <div className="rounded-2xl bg-strawberry-soft px-4 py-3 text-sm text-strawberry">{erro}</div>
      )}

      {/* Planos — só leitura, editar na página de Planos */}
      <div className="card space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">Planos activos</h2>
          <p className="text-xs text-muted">
            Para editar preços e limites, vai a{" "}
            <a href="/admin/planos" className="text-strawberry hover:underline">Planos</a>.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {planos.filter(p => p.ativo).map(plano => (
            <div key={plano.id} className="rounded-2xl border border-line bg-[#f8f8f9] p-4 space-y-1">
              <p className="text-xs font-semibold text-muted uppercase tracking-wide">{plano.nome}</p>
              <p className="text-lg font-bold text-ink">{mzn(plano.preco)}<span className="text-xs font-normal text-muted">/mês</span></p>
              <p className="text-xs text-muted">
                {plano.maxUtilizadores ? `${plano.maxUtilizadores} util.` : "Util. ilimitados"} ·{" "}
                {plano.maxPedidos ? `${plano.maxPedidos} pedidos` : "Pedidos ilimitados"}
              </p>
              <p className="text-[0.65rem] text-strawberry font-semibold">
                {plano.empresasActivas ?? 0} empresas activas
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Informações gerais */}
      <div className="card space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">Informações gerais</h2>
          <p className="text-xs text-muted">Dados do sistema e contacto de suporte.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">Nome do sistema</label>
            <input
              name="nomeSistema"
              type="text"
              required
              defaultValue={config?.nomeSistema ?? "Bisky"}
              className="field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">Email de suporte</label>
            <input
              name="emailSuporte"
              type="email"
              required
              defaultValue={config?.emailSuporte ?? ""}
              className="field"
            />
          </div>
        </div>
      </div>

      {/* Avisos */}
      <div className="card space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">Avisos de subscrição</h2>
          <p className="text-xs text-muted">Quando marcar uma empresa como "a expirar em breve" no dashboard.</p>
        </div>
        <div className="max-w-xs">
          <label className="mb-1.5 block text-xs font-medium text-muted">Dias antes da expiração para aviso</label>
          <div className="relative">
            <input
              name="diasAviso"
              type="number"
              min="1"
              max="60"
              required
              defaultValue={config?.diasAviso ?? 7}
              className="field pr-12"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">dias</span>
          </div>
        </div>
      </div>

      {/* Guardar */}
      <div className="flex items-center justify-end gap-3">
        {saved && (
          <span className="flex items-center gap-1.5 text-sm font-medium text-mint">
            <Check className="size-4" strokeWidth={2.5} />
            Guardado
          </span>
        )}
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-full bg-strawberry px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
        >
          {saving && <Loader2 className="size-4 animate-spin" strokeWidth={2} />}
          Guardar alterações
        </button>
      </div>
    </form>
  );
}
