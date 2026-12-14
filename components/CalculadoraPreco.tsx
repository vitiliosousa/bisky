"use client";

import { toast } from "@/components/ui";
import { calcularPreco, custoPorHora } from "@/lib/cost";
import { mzn } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Precificacao } from "@/lib/types";
import { Calculator, Loader2 } from "lucide-react";
import { useState, type KeyboardEvent } from "react";

const PERGUNTAS: { campo: keyof Precificacao; texto: string; exemplo: string }[] = [
  { campo: "ganhoMensal", texto: "Quanto quer receber por mês pelo seu trabalho? (MZN)", exemplo: "Ex.: 12000" },
  { campo: "despesasMensais", texto: "Quanto gasta por mês em gás, luz, água, etc.? (MZN)", exemplo: "Ex.: 4000" },
  { campo: "horasMensais", texto: "Quantas horas trabalha por mês?", exemplo: "Ex.: 160" },
];

/** Enter dentro da calculadora não deve guardar o produto inteiro. */
const semEnviar = (e: KeyboardEvent) => {
  if (e.key === "Enter" && e.target instanceof HTMLInputElement) e.preventDefault();
};

/**
 * Ajuda opcional para chegar a um preço. Não altera o custo do produto: o valor
 * calculado só passa para o preço se a pessoa tocar em "Usar este preço".
 */
export function CalculadoraPreco({
  custo,
  rendimento,
  horas,
  onHoras,
  onUsar,
  aviso = "Preço preenchido. Guarde o produto para confirmar.",
}: {
  /** Ingredientes e embalagem de 1 unidade. */
  custo: number;
  rendimento: number;
  /** Tempo para fazer a receita inteira, em horas. */
  horas: number;
  onHoras: (horas: number) => void;
  onUsar: (preco: number) => void;
  /** Mensagem depois de preencher o preço. */
  aviso?: string;
}) {
  const { precificacao, guardarPrecificacao } = useStore();
  const [aberta, setAberta] = useState(false);
  const [rascunho, setRascunho] = useState<Precificacao | null>(null);
  const [lucro, setLucro] = useState("20");
  const [aGuardar, setAGuardar] = useState(false);

  if (!precificacao) return null;

  const porHora = custoPorHora(precificacao);
  const dados = rascunho ?? (porHora === null ? precificacao : null);
  const horasInteiras = Math.floor(horas);
  const minutos = Math.round((horas - horasInteiras) * 60);
  const resultado =
    porHora !== null && horas > 0
      ? calcularPreco({ custo, horas, rendimento, porHora, lucroPercent: Number(lucro) || 0 })
      : null;

  async function guardar() {
    if (!dados) return;
    if (!(dados.horasMensais > 0)) {
      toast("Indique quantas horas trabalha por mês.", "info");
      return;
    }
    setAGuardar(true);
    try {
      await guardarPrecificacao(dados);
      setRascunho(null);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Erro ao guardar.", "error");
    } finally {
      setAGuardar(false);
    }
  }

  if (!aberta) {
    return (
      <button
        type="button"
        onClick={() => setAberta(true)}
        className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-strawberry hover:underline"
      >
        <Calculator className="size-4" strokeWidth={1.75} />
        Ajude-me a calcular o preço
      </button>
    );
  }

  return (
    <div className="mt-4 space-y-4 border-t border-line pt-4" onKeyDown={semEnviar}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold text-ink">Calcular o preço</h3>
        <button type="button" onClick={() => setAberta(false)} className="text-xs font-medium text-muted hover:text-ink">
          Fechar
        </button>
      </div>

      {dados ? (
        <div className="space-y-3">
          <p className="text-xs text-muted">Responde só uma vez. Vale para todos os produtos da confeitaria.</p>
          {PERGUNTAS.map((p) => (
            <label key={p.campo} className="lbl">
              {p.texto}
              <input
                type="number"
                min={0}
                step="any"
                className="field"
                placeholder={p.exemplo}
                value={dados[p.campo] || ""}
                onChange={(e) => setRascunho({ ...dados, [p.campo]: Number(e.target.value) })}
              />
            </label>
          ))}
          <button
            type="button"
            onClick={guardar}
            disabled={aGuardar}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-mint px-5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {aGuardar && <Loader2 className="size-4 animate-spin" strokeWidth={2} />}
            Continuar
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="lbl">
            Quanto tempo demora a fazer esta receita{rendimento > 1 ? ` (${rendimento} unidades)` : ""}?
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="number"
                min={0}
                className="field w-24"
                aria-label="Horas"
                placeholder="0"
                value={horasInteiras || ""}
                onChange={(e) => onHoras((Number(e.target.value) || 0) + minutos / 60)}
              />
              <span className="text-sm text-muted">horas</span>
              <input
                type="number"
                min={0}
                max={59}
                className="field w-24"
                aria-label="Minutos"
                placeholder="0"
                value={minutos || ""}
                onChange={(e) => onHoras(horasInteiras + Math.min(59, Number(e.target.value) || 0) / 60)}
              />
              <span className="text-sm text-muted">min</span>
            </div>
          </div>
          <label className="lbl">
            Lucro para o negócio (%) — opcional
            <input
              type="number"
              min={0}
              className="field w-24"
              value={lucro}
              onChange={(e) => setLucro(e.target.value)}
            />
          </label>

          {resultado ? (
            <div className="rounded-2xl bg-[#f4f5f7] p-3">
              <ul className="space-y-1.5 text-sm text-ink-soft">
                <li className="flex justify-between gap-3">
                  <span>Ingredientes e embalagem</span>
                  <span>{mzn(Math.round(custo))}</span>
                </li>
                <li className="flex justify-between gap-3">
                  <span>Trabalho e despesas</span>
                  <span>{mzn(Math.round(resultado.trabalho))}</span>
                </li>
                <li className="flex justify-between gap-3">
                  <span>Lucro para o negócio</span>
                  <span>{mzn(Math.round(resultado.lucro))}</span>
                </li>
                <li className="flex justify-between gap-3 border-t border-line pt-1.5 font-semibold text-ink">
                  <span>Preço calculado</span>
                  <span>{mzn(resultado.preco)}</span>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => {
                  onUsar(resultado.preco);
                  toast(aviso, "success");
                }}
                className="mt-3 w-full rounded-full bg-strawberry py-2 text-sm font-semibold text-white"
              >
                Usar este preço
              </button>
            </div>
          ) : (
            <p className="text-xs text-muted">Indique o tempo para ver o preço.</p>
          )}

          <button
            type="button"
            onClick={() => setRascunho(precificacao)}
            className="text-xs font-medium text-muted underline hover:text-ink"
          >
            Alterar o ganho, as despesas ou as horas do mês
          </button>
        </div>
      )}
    </div>
  );
}
