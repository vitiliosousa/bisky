import { describe, expect, it } from "vitest";
import {
  consumoDoPedido,
  custoProduto,
  custoProdutoDetalhado,
  custoUnitarioItemPedido,
  paraUnidadeIngrediente,
  unidadesCompativeis,
  calcularPreco,
  custoPorHora,
} from "../lib/cost";
import type { Ingrediente, Pedido, Produto } from "../lib/types";

const ing = (o: Partial<Ingrediente> & Pick<Ingrediente, "id" | "unidade">): Ingrediente =>
  ({ nome: o.id, quantidadeAtual: 100, precoCompra: 0, quantidadeCompra: 1, estoqueMinimo: 0, ...o }) as Ingrediente;

const farinha = ing({ id: "farinha", unidade: "kg", precoCompra: 80, quantidadeCompra: 1 });
const leite = ing({ id: "leite", unidade: "l", precoCompra: 60, quantidadeCompra: 1 });
const ovos = ing({ id: "ovos", unidade: "un", precoCompra: 120, quantidadeCompra: 12 });
const ingredientes = [farinha, leite, ovos];

const produto = (o: Partial<Produto> = {}): Produto =>
  ({ id: "p", nome: "Bolo", categoria: "Bolos", preco: 100, receita: [], ...o }) as Produto;

describe("conversão de unidades", () => {
  it("converte dentro da mesma família", () => {
    expect(paraUnidadeIngrediente(500, "g", "kg")).toBe(0.5);
    expect(paraUnidadeIngrediente(2, "kg", "g")).toBe(2000);
    expect(paraUnidadeIngrediente(250, "ml", "l")).toBe(0.25);
  });

  it("identifica famílias compatíveis", () => {
    expect(unidadesCompativeis("g", "kg")).toBe(true);
    expect(unidadesCompativeis("ml", "l")).toBe(true);
    expect(unidadesCompativeis("un", "un")).toBe(true);
    expect(unidadesCompativeis("g", "l")).toBe(false);
    expect(unidadesCompativeis("un", "kg")).toBe(false);
  });
});

describe("custoProduto", () => {
  it("soma ingredientes convertidos para a unidade de compra", () => {
    const p = produto({
      receita: [
        { ingredienteId: "farinha", quantidade: 500, unidade: "g" }, // 0,5 kg × 80 = 40
        { ingredienteId: "ovos", quantidade: 3, unidade: "un" }, // 3 × 10 = 30
      ],
    });
    expect(custoProduto(p, ingredientes)).toBeCloseTo(70);
  });

  it("linha com unidade incompatível não entra no custo", () => {
    const p = produto({ receita: [{ ingredienteId: "leite", quantidade: 500, unidade: "g" }] });
    expect(custoProduto(p, ingredientes)).toBe(0);
  });

  it("ingrediente apagado vale 0", () => {
    const p = produto({ receita: [{ ingredienteId: "fantasma", quantidade: 1, unidade: "kg" }] });
    expect(custoProduto(p, ingredientes)).toBe(0);
  });

  it("materiais contam por unidade vendida", () => {
    const p = produto({ materiaisNecessarios: [{ materialId: "caixa", quantidade: 2 }] });
    const materiais = [{ id: "caixa", nome: "Caixa", precoUnitario: 15, quantidade: 10 }] as never;
    expect(custoProduto(p, [], materiais)).toBe(30);
  });

  it("o custo é só ingredientes + insumos, mesmo com tempo de preparo guardado", () => {
    const p = produto({
      tempoPreparoHoras: 2,
      receita: [{ ingredienteId: "farinha", quantidade: 500, unidade: "g" }], // 40
    });
    expect(custoProdutoDetalhado(p, ingredientes)).toEqual({ ingredientes: 40, insumos: 0, total: 40 });
  });

  it("rendimento divide os ingredientes, mas não os materiais", () => {
    const p = produto({
      rendimento: 10,
      receita: [{ ingredienteId: "farinha", quantidade: 500, unidade: "g" }],
      materiaisNecessarios: [{ materialId: "caixa", quantidade: 1 }],
    });
    const materiais = [{ id: "caixa", nome: "Caixa", precoUnitario: 15, quantidade: 10 }] as never;
    const d = custoProdutoDetalhado(p, ingredientes, materiais);
    expect(d.ingredientes).toBeCloseTo(4); // 40 ÷ 10
    expect(d.insumos).toBe(15); // por unidade
    expect(d.total).toBeCloseTo(19);
  });

  it("rendimento em falta ou inválido conta como 1", () => {
    const base = { receita: [{ ingredienteId: "farinha", quantidade: 1, unidade: "kg" as const }] };
    for (const rendimento of [undefined, 0, -5]) {
      expect(custoProduto(produto({ ...base, rendimento }), ingredientes)).toBeCloseTo(80);
    }
  });
});

describe("custo do item do pedido", () => {
  const p = produto({
    rendimento: 10,
    tempoPreparoHoras: 2,
    receita: [{ ingredienteId: "farinha", quantidade: 500, unidade: "g" }],
  });

  it("usa a receita do produto quando não há ajuste", () => {
    expect(custoUnitarioItemPedido({ produtoId: "p" }, [p], ingredientes, [])).toBe(4);
  });

  it("usa a receita ajustada quando existe", () => {
    const c = custoUnitarioItemPedido(
      { produtoId: "p", receitaAjustada: [{ ingredienteId: "farinha", quantidade: 1000, unidade: "g" }] },
      [p],
      ingredientes,
      [],
    );
    expect(c).toBe(8); // 80 ÷ 10
  });

  it("produto desconhecido não tem custo", () => {
    expect(custoUnitarioItemPedido({ produtoId: "x" }, [p], ingredientes, [])).toBeUndefined();
  });
});

describe("calculadora de preço", () => {
  const mes = { ganhoMensal: 12000, despesasMensais: 4000, horasMensais: 160 };

  it("o custo de uma hora junta o ganho e as despesas", () => {
    expect(custoPorHora(mes)).toBe(100);
    expect(custoPorHora({ ...mes, horasMensais: 0 })).toBeNull();
  });

  it("soma ingredientes, trabalho e lucro", () => {
    expect(calcularPreco({ custo: 200, horas: 2, rendimento: 1, porHora: 100, lucroPercent: 20 }))
      .toEqual({ trabalho: 200, lucro: 80, preco: 480 });
  });

  it("divide o tempo pelas unidades da receita e arredonda para cima", () => {
    const r = calcularPreco({ custo: 10.3, horas: 1.5, rendimento: 12, porHora: 100, lucroPercent: 0 });
    expect(r.trabalho).toBeCloseTo(12.5);
    expect(r.preco).toBe(23);
  });
});

describe("consumoDoPedido", () => {
  const pedido = (qtd: number): Pedido => ({ id: "1", itens: [{ produtoId: "p", quantidade: qtd }] }) as Pedido;

  it("aplica o rendimento e converte unidades", () => {
    const p = produto({ rendimento: 10, receita: [{ ingredienteId: "farinha", quantidade: 500, unidade: "g" }] });
    const c = consumoDoPedido(pedido(5), [p], ingredientes);
    expect(c).toHaveLength(1);
    expect(c[0].quantidade).toBeCloseTo(0.25);
    expect(c[0].unidade).toBe("kg");
  });

  it("ignora linhas com unidade incompatível", () => {
    const p = produto({ receita: [{ ingredienteId: "leite", quantidade: 500, unidade: "g" }] });
    expect(consumoDoPedido(pedido(1), [p], ingredientes)).toEqual([]);
  });
});
