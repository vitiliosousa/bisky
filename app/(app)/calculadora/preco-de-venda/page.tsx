"use client";

import { CalculadoraPreco } from "@/components/CalculadoraPreco";
import { mzn } from "@/lib/format";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function PrecoDeVendaPage() {
  const [custo, setCusto] = useState("");
  const [preco, setPreco] = useState("");
  const [horas, setHoras] = useState(0);

  const custoNum = parseFloat(custo) || 0;
  const precoNum = parseFloat(preco) || 0;
  const sobra = precoNum - custoNum;

  return (
    <div className="animate-in space-y-4 sm:space-y-5">
      <Link
        href="/calculadora"
        className="hidden items-center gap-2 text-sm font-medium text-muted transition hover:text-ink lg:inline-flex"
      >
        <ArrowLeft className="size-4" strokeWidth={1.75} />
        Calculadora
      </Link>

      <div className="card mx-auto max-w-xl space-y-4">
        <label className="lbl">
          Quanto gasta em ingredientes e embalagem por unidade? (MZN)
          <input
            type="number"
            min={0}
            step="any"
            className="field"
            placeholder="Ex.: 200"
            value={custo}
            onChange={(e) => setCusto(e.target.value)}
          />
          <span className="mt-1 block text-xs text-muted">
            Não sabe? Use{" "}
            <Link href="/calculadora/custo-por-unidade" className="font-medium text-strawberry hover:underline">
              Custo por unidade
            </Link>
            .
          </span>
        </label>
        <label className="lbl">
          Preço de venda (MZN)
          <input
            type="number"
            min={0}
            step="any"
            className="field"
            placeholder="Ex.: 600"
            value={preco}
            onChange={(e) => setPreco(e.target.value)}
          />
        </label>

        {custoNum > 0 && precoNum > 0 && (
          <div
            className={`flex justify-between gap-3 border-t border-line pt-3 text-base font-semibold ${
              sobra >= 0 ? "text-mint" : "text-strawberry"
            }`}
          >
            <span>{sobra >= 0 ? "Ficam para si" : "Está a vender abaixo do que gastou"}</span>
            <span>{mzn(Math.round(sobra))}</span>
          </div>
        )}

        <CalculadoraPreco
          custo={custoNum}
          rendimento={1}
          horas={horas}
          onHoras={setHoras}
          onUsar={(valor) => setPreco(String(valor))}
          aviso="Preço preenchido."
        />
      </div>
    </div>
  );
}
