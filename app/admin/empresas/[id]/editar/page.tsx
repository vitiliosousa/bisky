"use client";

import { adminEmpresas, adminPlanos, type AdminEmpresaDetalhe, type AdminPlano } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { mzn } from "@/lib/format";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { use, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function EditarEmpresaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [empresa, setEmpresa] = useState<AdminEmpresaDetalhe | null>(null);
  const [planos, setPlanos] = useState<AdminPlano[]>([]);
  const [planoId, setPlanoId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([adminEmpresas.get(id), adminPlanos.list()])
      .then(([e, p]) => {
        setEmpresa(e);
        setPlanos(p.filter(x => x.ativo));
        setPlanoId(e.planoId);
      })
      .catch(e => setErro(e instanceof ApiError ? e.message : "Erro ao carregar."))
      .finally(() => setLoading(false));
  }, [id]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    setSaving(true);
    const fd = new FormData(e.currentTarget);
    const emailVal = (fd.get("email") as string).trim();
    try {
      await adminEmpresas.update(id, {
        nome: (fd.get("nome") as string).trim(),
        responsavel: (fd.get("responsavel") as string).trim(),
        email: emailVal || undefined,
        telefone: (fd.get("telefone") as string).trim(),
        endereco: (fd.get("endereco") as string).trim(),
        planoId,
      });
      router.replace(`/admin/empresas/${id}`);
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : "Erro ao guardar.");
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="card h-40 bg-[#f4f5f7]" />
        <div className="card h-32 bg-[#f4f5f7]" />
      </div>
    );
  }

  if (!empresa) {
    return (
      <div className="py-20 text-center">
        <p className="text-sm font-semibold text-ink">{erro ?? "Empresa não encontrada."}</p>
        <Link href="/admin/empresas" className="mt-3 inline-block text-sm text-strawberry underline">Voltar</Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        {/* Dados */}
        <div className="space-y-4">
          <div className="card space-y-4">
            <h2 className="text-sm font-semibold text-ink">Dados da empresa</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted">Nome da empresa *</label>
                <input name="nome" type="text" required className="field" defaultValue={empresa.nome} />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted">Responsável *</label>
                <input name="responsavel" type="text" required className="field" defaultValue={empresa.responsavel} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted">Email da empresa</label>
                <input name="email" type="email" className="field" defaultValue={empresa.email ?? ""} placeholder="opcional" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted">Telefone</label>
                <input name="telefone" type="tel" className="field" defaultValue={empresa.telefone} />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Morada</label>
              <input name="endereco" type="text" className="field" defaultValue={empresa.endereco} />
            </div>
          </div>

          {erro && (
            <div className="rounded-2xl bg-strawberry-soft px-4 py-3 text-sm font-medium text-strawberry">
              {erro}
            </div>
          )}

          <div className="flex gap-3">
            <Link
              href={`/admin/empresas/${id}`}
              className="flex-1 rounded-full border border-line py-3 text-center text-sm font-medium text-muted transition hover:bg-[#f4f5f7]"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={saving || !planoId}
              className="flex-1 flex items-center justify-center gap-2 rounded-full bg-strawberry py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
            >
              {saving ? <><Loader2 className="size-4 animate-spin" strokeWidth={2} /> A guardar…</> : "Guardar alterações"}
            </button>
          </div>
        </div>

        {/* Plano */}
        <div className="card space-y-3">
          <h2 className="text-sm font-semibold text-ink">Plano de acesso</h2>
          <p className="text-xs text-muted">Para alterar validade ou estado, use as acções na página de detalhe.</p>
          {planos.length === 0 ? (
            <p className="text-sm text-muted">A carregar planos…</p>
          ) : (
            <div className="space-y-2">
              {planos.map(plano => (
                <button
                  key={plano.id}
                  type="button"
                  onClick={() => setPlanoId(plano.id)}
                  className={`flex w-full flex-col rounded-xl border px-4 py-3 text-left transition ${
                    planoId === plano.id
                      ? "border-strawberry bg-strawberry-soft/20"
                      : "border-line bg-[#f8f8f9] hover:bg-[#f4f5f7]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-semibold ${planoId === plano.id ? "text-strawberry" : "text-ink"}`}>
                      {plano.nome}
                    </span>
                    <span className={`text-sm font-bold ${planoId === plano.id ? "text-strawberry" : "text-muted"}`}>
                      {mzn(plano.preco)}/mês
                    </span>
                  </div>
                  <span className="mt-0.5 text-xs text-muted">
                    {plano.maxUtilizadores ? `${plano.maxUtilizadores} util.` : "Ilimitados"} ·{" "}
                    {plano.maxPedidos ? `${plano.maxPedidos} pedidos` : "Pedidos ilimitados"}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
