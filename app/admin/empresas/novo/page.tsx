"use client";

import { adminEmpresas, adminPlanos, type AdminPlano } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { mzn } from "@/lib/format";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

export default function NovaEmpresaPage() {
  const router = useRouter();
  const [planos, setPlanos] = useState<AdminPlano[]>([]);
  const [planoId, setPlanoId] = useState("");
  const [trial, setTrial] = useState(true);
  const [diasTrial, setDiasTrial] = useState("14");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    adminPlanos.list().then(p => {
      setPlanos(p.filter(x => x.ativo));
      if (p.length > 0) setPlanoId(p[0].id);
    });
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    setLoading(true);

    const fd = new FormData(e.currentTarget);
    const responsavel = fd.get("responsavel") as string;

    try {
      const emailVal = (fd.get("email") as string).trim();
      const empresa = await adminEmpresas.create({
        nome: fd.get("nome") as string,
        responsavel,
        ...(emailVal ? { email: emailVal } : {}),
        telefone: fd.get("telefone") as string,
        endereco: fd.get("endereco") as string,
        planoId,
        adminEmail: fd.get("adminEmail") as string,
        adminPassword: fd.get("adminPassword") as string,
        adminNome: responsavel,
        trial,
        ...(trial
          ? { diasTrial: Number(diasTrial) }
          : { dataExpiracao: fd.get("dataExpiracao") as string }),
      });
      router.replace(`/admin/empresas/${empresa.id}`);
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : "Erro ao criar empresa.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        {/* Dados da empresa */}
        <div className="space-y-4">
          <div className="card space-y-4">
            <h2 className="text-sm font-semibold text-ink">Dados da empresa</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted">Nome da empresa *</label>
                <input name="nome" type="text" required placeholder="ex: Doces da Ana" className="field" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted">Nome do responsável *</label>
                <input name="responsavel" type="text" required placeholder="ex: Ana Silva" className="field" />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted">Email da empresa</label>
                <input name="email" type="email" placeholder="geral@empresa.mz" className="field" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted">Telefone</label>
                <input name="telefone" type="tel" placeholder="+258 84 000 0000" className="field" />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">Endereço</label>
              <input name="endereco" type="text" placeholder="Av. Eduardo Mondlane 123, Maputo" className="field" />
            </div>
          </div>

          {/* Conta do administrador */}
          <div className="card space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-ink">Conta de acesso do responsável</h2>
              <p className="text-xs text-muted">Credenciais para entrar no sistema. O responsável pode alterar a senha depois.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted">Email de acesso *</label>
                <input name="adminEmail" type="email" required placeholder="ana@empresa.mz" className="field" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted">Palavra-passe *</label>
                <div className="relative">
                  <input
                    name="adminPassword"
                    type={mostrarSenha ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="Mínimo 6 caracteres"
                    className="field pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarSenha(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition hover:text-ink"
                    aria-label={mostrarSenha ? "Esconder senha" : "Mostrar senha"}
                  >
                    {mostrarSenha
                      ? <EyeOff className="size-4" strokeWidth={1.75} />
                      : <Eye className="size-4" strokeWidth={1.75} />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {erro && (
            <div className="rounded-2xl bg-strawberry-soft px-4 py-3 text-sm font-medium text-strawberry">
              {erro}
            </div>
          )}
        </div>

        {/* Plano e activação */}
        <div className="space-y-4">
          <div className="card space-y-4">
            <h2 className="text-sm font-semibold text-ink">Plano de acesso</h2>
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

          <div className="card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-ink">Período de trial</h2>
                <p className="text-xs text-muted">Acesso gratuito antes do primeiro pagamento.</p>
              </div>
              <button
                type="button"
                onClick={() => setTrial(v => !v)}
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition ${
                  trial ? "bg-strawberry" : "bg-[#d4d5d7]"
                }`}
              >
                <span className={`size-3.5 rounded-full bg-white shadow transition ${trial ? "translate-x-4" : "translate-x-0.5"}`} />
              </button>
            </div>

            {trial ? (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted">Duração do trial</label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    max="90"
                    value={diasTrial}
                    onChange={e => setDiasTrial(e.target.value)}
                    className="field pr-12"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">dias</span>
                </div>
              </div>
            ) : (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted">Data de expiração *</label>
                <input
                  name="dataExpiracao"
                  type="date"
                  required
                  className="field"
                  defaultValue={new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)}
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || !planoId}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-strawberry py-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" strokeWidth={2} />
                A criar…
              </>
            ) : (
              "Criar empresa"
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
