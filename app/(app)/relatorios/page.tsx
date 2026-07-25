"use client";

import { mzn } from "@/lib/format";
import { useStore } from "@/lib/store";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Receipt,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import { useMemo, useState } from "react";

const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const MESES_FULL = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

export default function RelatoriosPage() {
  const { pedidos, produtos, clientes, ingredientes, movimentos } = useStore();

  const anoAtual = new Date().getFullYear();
  const mesAtual = new Date().getMonth(); // 0-indexed
  const [ano, setAno] = useState(anoAtual);
  const [mes, setMes] = useState<number | null>(null); // null = ano todo

  // prefixo para filtrar strings de data "YYYY-MM-DD"
  const prefixo = mes === null
    ? String(ano)
    : `${ano}-${String(mes + 1).padStart(2, "0")}`;

  const stats = useMemo(() => {
    const movFiltrados = movimentos.filter((m) => m.data.startsWith(prefixo));
    const pedFiltrados = pedidos.filter(
      (p) => p.estado !== "cancelado" && p.criadoEm.startsWith(prefixo),
    );

    const vendidos = new Map<string, number>();
    const gastoCliente = new Map<string, number>();
    const usoIng = new Map<string, number>();

    for (const p of pedFiltrados) {
      gastoCliente.set(p.clienteId, (gastoCliente.get(p.clienteId) ?? 0) + p.valor);
      for (const item of p.itens) {
        vendidos.set(item.produtoId, (vendidos.get(item.produtoId) ?? 0) + item.quantidade);
        const pr = produtos.find((x) => x.id === item.produtoId);
        if (!pr) continue;
        for (const r of pr.receita) {
          usoIng.set(
            r.ingredienteId,
            (usoIng.get(r.ingredienteId) ?? 0) + r.quantidade * item.quantidade,
          );
        }
      }
    }

    const topProdutos = [...vendidos.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    const topClientes = [...gastoCliente.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    const topIng = [...usoIng.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

    const receita = movFiltrados.filter((m) => m.tipo === "entrada").reduce((s, m) => s + m.valor, 0);
    const despesas = movFiltrados.filter((m) => m.tipo === "saida").reduce((s, m) => s + m.valor, 0);
    const ticketMedio = pedFiltrados.length > 0
      ? pedFiltrados.reduce((s, p) => s + p.valor, 0) / pedFiltrados.length
      : 0;

    return {
      topProdutos,
      topClientes,
      topIng,
      receita,
      despesas,
      lucro: receita - despesas,
      ticketMedio,
      totalPedidos: pedFiltrados.length,
    };
  }, [pedidos, produtos, movimentos, prefixo]);

  // Resumo mensal — só no modo "Ano todo"
  const resumoMensal = useMemo(() => {
    if (mes !== null) return null;
    return Array.from({ length: 12 }, (_, i) => {
      const key = `${ano}-${String(i + 1).padStart(2, "0")}`;
      const receita = movimentos
        .filter((m) => m.tipo === "entrada" && m.data.startsWith(key))
        .reduce((s, m) => s + m.valor, 0);
      const despesas = movimentos
        .filter((m) => m.tipo === "saida" && m.data.startsWith(key))
        .reduce((s, m) => s + m.valor, 0);
      const pedCount = pedidos.filter(
        (p) => p.estado !== "cancelado" && p.criadoEm.startsWith(key),
      ).length;
      return { mes: i, receita, despesas, lucro: receita - despesas, pedCount };
    });
  }, [movimentos, pedidos, ano, mes]);

  const periodoLabel = mes === null ? `Ano ${ano}` : `${MESES_FULL[mes]} ${ano}`;

  return (
    <div className="animate-in space-y-4">
      {/* ── Seletor de período ─────────────────────────────── */}
      <div className="card space-y-3 !p-3 sm:!p-4">
        {/* Navegação de ano */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setAno((a) => a - 1)}
            className="flex size-8 items-center justify-center rounded-full text-muted transition hover:bg-[#f4f5f7] hover:text-ink"
          >
            <ChevronLeft className="size-4" strokeWidth={1.75} />
          </button>
          <span className="text-sm font-semibold text-ink">{ano}</span>
          <button
            type="button"
            onClick={() => setAno((a) => a + 1)}
            disabled={ano >= anoAtual}
            className="flex size-8 items-center justify-center rounded-full text-muted transition hover:bg-[#f4f5f7] hover:text-ink disabled:pointer-events-none disabled:opacity-30"
          >
            <ChevronRight className="size-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Pills de mês */}
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => setMes(null)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              mes === null
                ? "bg-strawberry text-white shadow-sm shadow-strawberry/30"
                : "bg-[#f4f5f7] text-ink-soft hover:bg-[#ececee]"
            }`}
          >
            Ano todo
          </button>
          {MESES.map((label, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setMes(i)}
              disabled={ano === anoAtual && i > mesAtual}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition disabled:pointer-events-none disabled:opacity-30 ${
                mes === i
                  ? "bg-strawberry text-white shadow-sm shadow-strawberry/30"
                  : "bg-[#f4f5f7] text-ink-soft hover:bg-[#ececee]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <p className="text-xs text-muted">
          A mostrar dados de <span className="font-semibold text-ink">{periodoLabel}</span>
        </p>
      </div>

      {/* ── KPIs ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        <div className="card flex flex-col justify-between !p-3.5 sm:!p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted sm:text-sm">Receita</p>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mint-soft text-mint sm:size-10">
              <ArrowUpRight className="size-4 sm:size-[1.125rem]" strokeWidth={2} />
            </span>
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-mint sm:mt-3 sm:text-3xl">
            {mzn(stats.receita)}
          </p>
        </div>

        <div className="card flex flex-col justify-between !p-3.5 sm:!p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted sm:text-sm">Despesas</p>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-caramel-soft text-caramel sm:size-10">
              <ArrowDownLeft className="size-4 sm:size-[1.125rem]" strokeWidth={2} />
            </span>
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-caramel sm:mt-3 sm:text-3xl">
            {mzn(stats.despesas)}
          </p>
        </div>

        <div className="card flex flex-col justify-between !p-3.5 sm:!p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted sm:text-sm">Lucro</p>
            <span
              className={`flex size-8 shrink-0 items-center justify-center rounded-full sm:size-10 ${
                stats.lucro >= 0 ? "bg-mint-soft text-mint" : "bg-strawberry-soft text-strawberry"
              }`}
            >
              <TrendingUp className="size-4 sm:size-[1.125rem]" strokeWidth={1.75} />
            </span>
          </div>
          <p
            className={`mt-2 text-2xl font-semibold tracking-tight sm:mt-3 sm:text-3xl ${
              stats.lucro >= 0 ? "text-ink" : "text-strawberry"
            }`}
          >
            {mzn(stats.lucro)}
          </p>
        </div>

        <div className="card col-span-2 flex flex-col justify-between !p-3.5 sm:col-span-1 sm:!p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted sm:text-sm">Ticket médio</p>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-blueberry-soft text-blueberry sm:size-10">
              <Receipt className="size-4 sm:size-[1.125rem]" strokeWidth={2} />
            </span>
          </div>
          <div className="mt-2 sm:mt-3">
            <p className="text-2xl font-semibold tracking-tight text-blueberry sm:text-3xl">
              {mzn(Math.round(stats.ticketMedio))}
            </p>
            <p className="mt-0.5 text-[0.7rem] text-muted sm:text-xs">
              {stats.totalPedidos} pedido{stats.totalPedidos !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
      </div>

      {/* ── Resumo mensal (só no modo Ano todo) ──────────────── */}
      {resumoMensal && (
        <div className="card !p-0 overflow-hidden">
          <div className="border-b border-line px-4 py-3 sm:px-5">
            <h2 className="text-sm font-semibold text-ink">Mês a mês</h2>
            <p className="text-xs text-muted">Receita, despesas e lucro por mês em {ano}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-sm">
              <thead>
                <tr className="border-b border-line bg-[#f8f8f9]">
                  <th className="px-4 py-2.5 text-left text-xs font-semibold text-muted sm:px-5">Mês</th>
                  <th className="px-3 py-2.5 text-right text-xs font-semibold text-muted">Receita</th>
                  <th className="px-3 py-2.5 text-right text-xs font-semibold text-muted">Despesas</th>
                  <th className="px-3 py-2.5 text-right text-xs font-semibold text-muted sm:px-5">Lucro</th>
                  <th className="px-3 py-2.5 text-right text-xs font-semibold text-muted sm:px-5">Pedidos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {resumoMensal.map(({ mes: m, receita, despesas, lucro, pedCount }) => {
                  const futuro = ano === anoAtual && m > mesAtual;
                  const semDados = receita === 0 && despesas === 0 && pedCount === 0;
                  if (futuro) return null;
                  return (
                    <tr
                      key={m}
                      onClick={() => setMes(m)}
                      className="cursor-pointer transition hover:bg-[#f8f8f9]"
                    >
                      <td className="px-4 py-3 font-medium text-ink sm:px-5">
                        {MESES_FULL[m]}
                      </td>
                      <td className="px-3 py-3 text-right font-semibold text-mint">
                        {semDados ? <span className="text-muted font-normal">—</span> : mzn(receita)}
                      </td>
                      <td className="px-3 py-3 text-right font-semibold text-caramel">
                        {semDados ? <span className="text-muted font-normal">—</span> : mzn(despesas)}
                      </td>
                      <td className="px-3 py-3 text-right font-semibold sm:px-5">
                        {semDados ? (
                          <span className="text-muted font-normal">—</span>
                        ) : (
                          <span className={lucro >= 0 ? "text-ink" : "text-strawberry"}>
                            {mzn(lucro)}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right text-muted sm:px-5">
                        {pedCount > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#f4f5f7] px-2 py-0.5 text-xs font-semibold text-ink-soft">
                            <ShoppingBag className="size-3" strokeWidth={1.75} />
                            {pedCount}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Rankings ─────────────────────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Produtos mais vendidos */}
        <div className="card">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-ink">Produtos mais vendidos</h2>
            <p className="text-xs text-muted">Por quantidade de unidades · {periodoLabel}</p>
          </div>
          {stats.topProdutos.length === 0 ? (
            <p className="rounded-2xl bg-[#f4f5f7] px-4 py-8 text-center text-sm text-muted">
              Sem vendas neste período.
            </p>
          ) : (
            <ul className="space-y-3">
              {stats.topProdutos.map(([id, qty], i) => {
                const pr = produtos.find((p) => p.id === id);
                const pct = Math.round((qty / stats.topProdutos[0][1]) * 100);
                return (
                  <li key={id} className="flex items-center gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-strawberry-soft text-xs font-bold text-strawberry">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-ink">{pr?.nome ?? "—"}</p>
                        <p className="shrink-0 text-xs text-muted">{qty} un.</p>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#f4f5f7]">
                        <div className="h-full rounded-full bg-strawberry" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Melhores clientes */}
        <div className="card">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-ink">Melhores clientes</h2>
            <p className="text-xs text-muted">Por valor total gasto · {periodoLabel}</p>
          </div>
          {stats.topClientes.length === 0 ? (
            <p className="rounded-2xl bg-[#f4f5f7] px-4 py-8 text-center text-sm text-muted">
              Sem pedidos neste período.
            </p>
          ) : (
            <ul className="space-y-3">
              {stats.topClientes.map(([id, total], i) => {
                const c = clientes.find((x) => x.id === id);
                const pct = Math.round((total / stats.topClientes[0][1]) * 100);
                return (
                  <li key={id} className="flex items-center gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-blueberry-soft text-xs font-bold text-blueberry">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-ink">{c?.nome ?? "—"}</p>
                        <p className="shrink-0 text-xs text-muted">{mzn(total)}</p>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#f4f5f7]">
                        <div className="h-full rounded-full bg-blueberry" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Ingredientes mais usados */}
        <div className="card">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-ink">Ingredientes mais usados</h2>
            <p className="text-xs text-muted">Consumo estimado pelas receitas · {periodoLabel}</p>
          </div>
          {stats.topIng.length === 0 ? (
            <p className="rounded-2xl bg-[#f4f5f7] px-4 py-8 text-center text-sm text-muted">
              Sem consumo registado neste período.
            </p>
          ) : (
            <ul className="space-y-3">
              {stats.topIng.map(([id, qty], i) => {
                const ing = ingredientes.find((x) => x.id === id);
                const pct = Math.round((qty / stats.topIng[0][1]) * 100);
                return (
                  <li key={id} className="flex items-center gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-caramel-soft text-xs font-bold text-caramel">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-ink">{ing?.nome ?? "—"}</p>
                        <p className="shrink-0 text-xs text-muted">
                          ~{Math.round(qty * 10) / 10} {ing?.unidade}
                        </p>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#f4f5f7]">
                        <div className="h-full rounded-full bg-caramel" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Desempenho financeiro */}
        <div className="card">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-ink">Desempenho financeiro</h2>
            <p className="text-xs text-muted">Receita vs. despesas · {periodoLabel}</p>
          </div>
          <div className="space-y-4">
            <div>
              <div className="mb-1.5 flex items-baseline justify-between">
                <span className="text-sm font-medium text-muted">Receita</span>
                <span className="text-sm font-semibold text-mint">{mzn(stats.receita)}</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-[#f4f5f7]">
                <div className="h-full rounded-full bg-mint" style={{ width: "100%" }} />
              </div>
            </div>
            <div>
              <div className="mb-1.5 flex items-baseline justify-between">
                <span className="text-sm font-medium text-muted">Despesas</span>
                <span className="text-sm font-semibold text-caramel">{mzn(stats.despesas)}</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-[#f4f5f7]">
                <div
                  className="h-full rounded-full bg-caramel"
                  style={{
                    width: `${
                      stats.receita > 0
                        ? Math.min(100, (stats.despesas / stats.receita) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
            <div
              className={`flex items-center justify-between rounded-2xl p-4 ${
                stats.lucro >= 0 ? "bg-mint-soft" : "bg-strawberry-soft"
              }`}
            >
              <span
                className={`text-sm font-semibold ${
                  stats.lucro >= 0 ? "text-mint" : "text-strawberry"
                }`}
              >
                Lucro
              </span>
              <span
                className={`text-xl font-semibold tracking-tight ${
                  stats.lucro >= 0 ? "text-mint" : "text-strawberry"
                }`}
              >
                {mzn(stats.lucro)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
