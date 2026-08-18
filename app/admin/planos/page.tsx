"use client";

import { adminPlanos, type AdminPlano } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { mzn } from "@/lib/format";
import { Check, Infinity as InfinityIcon, Loader2, Users, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

const FUNCIONALIDADES: { key: "temContasFinanceiras" | "temRelatoriosAvancados" | "temExportacao" | "temEquipa"; label: string }[] = [
  { key: "temContasFinanceiras", label: "Contas a pagar/receber" },
  { key: "temRelatoriosAvancados", label: "Relatórios" },
  { key: "temExportacao", label: "Exportação PDF/Excel" },
  { key: "temEquipa", label: "Equipa (multiutilizador)" },
];

function PlanoCard({ plano, onSaved }: { plano: AdminPlano; onSaved: () => void }) {
  const [editando, setEditando] = useState(false);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    setSaving(true);
    const fd = new FormData(e.currentTarget);
    const maxUtil = fd.get("maxUtilizadores") as string;
    const maxPed = fd.get("maxPedidos") as string;
    try {
      await adminPlanos.update(plano.id, {
        preco: Number(fd.get("preco")),
        descricao: fd.get("descricao") as string,
        maxUtilizadores: maxUtil ? Number(maxUtil) : null,
        maxPedidos: maxPed ? Number(maxPed) : null,
        temContasFinanceiras: fd.get("temContasFinanceiras") === "on",
        temRelatoriosAvancados: fd.get("temRelatoriosAvancados") === "on",
        temExportacao: fd.get("temExportacao") === "on",
        temEquipa: fd.get("temEquipa") === "on",
      });
      onSaved();
      setEditando(false);
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : "Erro ao guardar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={`card space-y-4 transition ${editando ? "ring-2 ring-strawberry/30" : ""}`}>
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-ink">{plano.nome}</h2>
          <p className="text-xs text-muted">{plano.descricao}</p>
        </div>
        <span className={`rounded-full px-2 py-0.5 text-[0.65rem] font-semibold ${plano.ativo ? "bg-mint-soft text-mint" : "bg-[#f4f5f7] text-muted"}`}>
          {plano.ativo ? "Activo" : "Inactivo"}
        </span>
      </div>

      {editando ? (
        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Descrição</label>
            <input name="descricao" type="text" defaultValue={plano.descricao} className="field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Preço (MZN/mês)</label>
            <input name="preco" type="number" min="0" required defaultValue={plano.preco} className="field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Máx. utilizadores</label>
            <input
              name="maxUtilizadores"
              type="number"
              min="1"
              defaultValue={plano.maxUtilizadores ?? ""}
              placeholder="Ilimitado"
              className="field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Máx. pedidos</label>
            <input
              name="maxPedidos"
              type="number"
              min="1"
              defaultValue={plano.maxPedidos ?? ""}
              placeholder="Ilimitado"
              className="field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">Funcionalidades</label>
            <div className="space-y-1.5">
              {FUNCIONALIDADES.map((f) => (
                <label key={f.key} className="flex items-center gap-2 text-xs text-ink-soft">
                  <input
                    name={f.key}
                    type="checkbox"
                    defaultChecked={plano[f.key]}
                    className="size-4 rounded border-line accent-strawberry"
                  />
                  {f.label}
                </label>
              ))}
            </div>
          </div>
          {erro && <p className="text-xs text-strawberry">{erro}</p>}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => { setEditando(false); setErro(null); }}
              className="flex-1 rounded-full border border-line py-2 text-xs font-medium text-muted transition hover:bg-[#f4f5f7]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-full bg-strawberry py-2 text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
            >
              {saving ? <Loader2 className="mx-auto size-3.5 animate-spin" strokeWidth={2} /> : "Guardar"}
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="rounded-2xl bg-[#f8f8f9] p-4 text-center">
            <p className="text-2xl font-bold text-ink">{mzn(plano.preco)}</p>
            <p className="text-xs text-muted">por mês</p>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-muted">
                <Users className="size-3.5" strokeWidth={1.75} /> Utilizadores
              </span>
              <span className="font-semibold text-ink">
                {plano.maxUtilizadores ?? <InfinityIcon className="inline size-4" strokeWidth={1.75} />}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted">Pedidos</span>
              <span className="font-semibold text-ink">
                {plano.maxPedidos ?? <InfinityIcon className="inline size-4" strokeWidth={1.75} />}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-2">
              <span className="text-muted">Empresas activas</span>
              <span className="font-semibold text-strawberry">{plano.empresasActivas ?? 0}</span>
            </div>
          </div>

          <ul className="space-y-1.5 border-t border-line pt-3 text-xs">
            {FUNCIONALIDADES.map((f) => (
              <li key={f.key} className="flex items-center gap-1.5">
                {plano[f.key] ? (
                  <Check className="size-3.5 shrink-0 text-mint" strokeWidth={2.25} />
                ) : (
                  <X className="size-3.5 shrink-0 text-muted" strokeWidth={2.25} />
                )}
                <span className={plano[f.key] ? "text-ink-soft" : "text-muted"}>{f.label}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => setEditando(true)}
            className="w-full rounded-full border border-line py-2 text-sm font-medium text-ink transition hover:bg-[#f4f5f7]"
          >
            Editar plano
          </button>
        </>
      )}
    </div>
  );
}

export default function PlanosPage() {
  const [planos, setPlanos] = useState<AdminPlano[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  function carregar() {
    setLoading(true);
    adminPlanos.list()
      .then(setPlanos)
      .catch(e => setErro(e instanceof ApiError ? e.message : "Erro ao carregar."))
      .finally(() => setLoading(false));
  }

  useEffect(() => { carregar(); }, []);

  return (
    <div className="space-y-5">
      {erro && (
        <div className="rounded-2xl bg-strawberry-soft px-4 py-3 text-sm text-strawberry">{erro}</div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map(i => (
            <div key={i} className="card h-64 animate-pulse bg-[#f4f5f7]" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          {planos.map(plano => (
            <PlanoCard key={plano.id} plano={plano} onSaved={carregar} />
          ))}
        </div>
      )}

      <div className="card">
        <h2 className="text-sm font-semibold text-ink">Nota sobre limites</h2>
        <p className="mt-1 text-xs text-muted">
          Os limites de utilizadores e pedidos são verificados pela API no momento de criar novos utilizadores.
          Alterar um plano não afecta retroativamente as empresas já subscritas — apenas novos acessos e renovações.
        </p>
      </div>
    </div>
  );
}
