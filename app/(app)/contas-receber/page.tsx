"use client";

import { Empty } from "@/components/Empty";
import { Pagination } from "@/components/Pagination";
import { StatusBadge } from "@/components/ui";
import { dataCurta, hoje, mzn } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { EstadoPedido } from "@/lib/types";
import { usePagination } from "@/lib/usePagination";
import {
  AlertTriangle,
  ChevronRight,
  Clock,
  Search,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

type Filtro = "todas" | "atrasadas";

function initials(nome: string) {
  return nome
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export default function ContasReceberPage() {
  const { pedidos, clientes, movimentos } = useStore();
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("todas");

  const hojeISO = hoje();
  const mesAtual = hojeISO.slice(0, 7);

  const pendentes = useMemo(
    () => pedidos.filter((p) => p.estado !== "cancelado" && p.pago < p.valor),
    [pedidos],
  );
  const atrasadas = pendentes.filter((p) => p.dataEntrega < hojeISO);
  const totalAberto = pendentes.reduce((s, p) => s + (p.valor - p.pago), 0);
  const totalAtrasado = atrasadas.reduce((s, p) => s + (p.valor - p.pago), 0);
  const recebidoMes = movimentos
    .filter(
      (m) =>
        m.tipo === "entrada" &&
        m.categoria === "Pedidos" &&
        m.data.startsWith(mesAtual),
    )
    .reduce((s, m) => s + m.valor, 0);

  const filtered = useMemo(() => {
    const q = busca.toLowerCase().trim();
    return [...pendentes]
      .filter((p) => {
        if (filtro === "atrasadas" && p.dataEntrega >= hojeISO) return false;
        const cliente = clientes.find((c) => c.id === p.clienteId);
        return !q || (cliente?.nome.toLowerCase().includes(q) ?? false);
      })
      .sort((a, b) => {
        const aAtrasada = a.dataEntrega < hojeISO;
        const bAtrasada = b.dataEntrega < hojeISO;
        if (aAtrasada !== bAtrasada) return aAtrasada ? -1 : 1;
        return a.dataEntrega.localeCompare(b.dataEntrega);
      });
  }, [pendentes, busca, filtro, clientes, hojeISO]);

  const { page, setPage, totalPages, pageItems, total, pageSize } =
    usePagination(filtered);

  return (
    <div className="animate-in space-y-4">
      {/* ── KPIs ───────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
        <div className="card flex flex-col justify-between !p-3.5 sm:!p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted sm:text-sm">Em aberto</p>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-caramel-soft text-caramel sm:size-10">
              <Clock className="size-4 sm:size-[1.125rem]" strokeWidth={1.75} />
            </span>
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-caramel sm:mt-3 sm:text-3xl">
            {mzn(totalAberto)}
          </p>
          <p className="mt-1 text-[0.7rem] text-muted sm:text-xs">
            {pendentes.length} pedido{pendentes.length === 1 ? "" : "s"}
          </p>
        </div>
        <div className="card flex flex-col justify-between !p-3.5 sm:!p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted sm:text-sm">Atrasadas</p>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-strawberry-soft text-strawberry sm:size-10">
              <AlertTriangle
                className="size-4 sm:size-[1.125rem]"
                strokeWidth={1.75}
              />
            </span>
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-strawberry sm:mt-3 sm:text-3xl">
            {mzn(totalAtrasado)}
          </p>
          <p className="mt-1 text-[0.7rem] text-muted sm:text-xs">
            {atrasadas.length} pedido{atrasadas.length === 1 ? "" : "s"}
          </p>
        </div>
        <div className="card col-span-2 flex flex-col justify-between !p-3.5 sm:col-span-1 sm:!p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted sm:text-sm">Recebido este mês</p>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mint-soft text-mint sm:size-10">
              <Wallet className="size-4 sm:size-[1.125rem]" strokeWidth={1.75} />
            </span>
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-mint sm:mt-3 sm:text-3xl">
            {mzn(recebidoMes)}
          </p>
        </div>
      </div>

      {/* ── Toolbar ─────────────────────────────────────────── */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label
          className="search-pill w-full min-w-0 sm:flex-1"
          style={{ maxWidth: "none" }}
        >
          <Search className="size-4 shrink-0" strokeWidth={1.75} />
          <input
            type="search"
            placeholder="Pesquisar cliente…"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </label>

        <select
          value={filtro}
          onChange={(e) => setFiltro(e.target.value as Filtro)}
          className="h-10 min-w-0 cursor-pointer appearance-none rounded-full bg-[#f4f5f7] pl-4 pr-9 text-sm font-medium text-ink-soft outline-none transition focus:ring-2 focus:ring-strawberry-soft"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2378716c' d='M6 8L1 3h10z'/%3E%3C/svg%3E\")",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "right 1rem center",
          }}
          aria-label="Filtrar contas a receber"
        >
          <option value="todas">Todas</option>
          <option value="atrasadas">
            Atrasadas{atrasadas.length > 0 ? ` (${atrasadas.length})` : ""}
          </option>
        </select>
      </div>

      {/* ── Lista ───────────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <div className="card">
          <Empty
            message={
              busca || filtro !== "todas"
                ? "Nenhuma conta encontrada."
                : "Sem contas a receber. Todos os pedidos estão pagos."
            }
          />
        </div>
      ) : (
        <>
          <div className="card p-2!">
            <ul className="divide-y divide-line">
              {pageItems.map((p) => {
                const cliente = clientes.find((c) => c.id === p.clienteId);
                const falta = p.valor - p.pago;
                const atrasada = p.dataEntrega < hojeISO;
                return (
                  <li key={p.id}>
                    <Link
                      href={`/pedidos/${p.id}`}
                      className="group flex items-center gap-3 px-3 py-3.5 sm:gap-4"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blueberry text-xs font-bold text-white sm:size-11">
                        {initials(cliente?.nome ?? "?")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-ink group-hover:text-strawberry">
                          {cliente?.nome ?? "—"}
                        </span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-1.5">
                          <StatusBadge estado={p.estado as EstadoPedido} />
                          <span className="truncate text-xs text-muted">
                            Entrega {dataCurta(p.dataEntrega)}
                          </span>
                        </span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-0.5">
                        <span className="text-sm font-semibold text-strawberry">
                          {mzn(falta)}
                        </span>
                        <span
                          className={`text-[0.65rem] font-semibold ${
                            atrasada ? "text-strawberry" : "text-caramel"
                          }`}
                        >
                          {atrasada ? "Atrasada" : "Em aberto"}
                        </span>
                      </span>
                      <ChevronRight
                        className="size-4 shrink-0 text-muted transition group-hover:text-strawberry"
                        strokeWidth={1.75}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            pageSize={pageSize}
            onChange={setPage}
          />
        </>
      )}
    </div>
  );
}
