import type {
  Ingrediente,
  ItemMaterial,
  ItemReceita,
  Material,
  Pedido,
  Produto,
  Unidade,
} from "./types";

const toGramsOrMl: Record<Unidade, number> = {
  kg: 1000,
  g: 1,
  l: 1000,
  ml: 1,
  un: 1,
};

function unidadeBase(u: Unidade): "g" | "ml" | "un" {
  if (u === "kg" || u === "g") return "g";
  if (u === "l" || u === "ml") return "ml";
  return "un";
}

/** True se as duas unidades são da mesma família (massa, volume ou unidade) e portanto convertíveis. */
export function unidadesCompativeis(a: Unidade, b: Unidade): boolean {
  return unidadeBase(a) === unidadeBase(b);
}

/** Unidades que a receita rende (a receita é para o lote inteiro). Mínimo 1. */
export function rendimentoDe(produto: Pick<Produto, "rendimento">): number {
  const r = produto.rendimento;
  return r && r > 0 ? r : 1;
}

/** Converte quantidade para a unidade base do ingrediente (kg/l/un). */
export function paraUnidadeIngrediente(
  quantidade: number,
  de: Unidade,
  para: Unidade,
): number {
  if (de === para) return quantidade;
  if (de === "un" || para === "un") return quantidade;
  const base = quantidade * toGramsOrMl[de];
  return base / toGramsOrMl[para];
}

export function custoUnitario(ing: Ingrediente): number {
  return ing.precoCompra / ing.quantidadeCompra;
}

export function custoItemReceita(
  item: ItemReceita,
  ingredientes: Ingrediente[],
): number {
  const ing = ingredientes.find((i) => i.id === item.ingredienteId);
  if (!ing) return 0;
  // Unidades de famílias diferentes (ex.: g vs l) não são convertíveis: não entram no custo.
  if (!unidadesCompativeis(item.unidade, ing.unidade)) return 0;
  const qty = paraUnidadeIngrediente(item.quantidade, item.unidade, ing.unidade);
  return qty * custoUnitario(ing);
}

export function custoItemMaterial(
  item: ItemMaterial,
  materiais: Material[],
): number {
  const mat = materiais.find((m) => m.id === item.materialId);
  if (!mat) return 0;
  return item.quantidade * mat.precoUnitario;
}

/** Mão de obra = valor da hora (conta) × tempo de preparo (produto). */
export function custoMaoDeObra(tempoPreparoHoras: number, valorHora: number): number {
  return tempoPreparoHoras * valorHora;
}

/** Custos indiretos = % (conta) sobre o custo directo (ingredientes + insumos + mão de obra). */
export function custoIndireto(custoDireto: number, taxaCustoIndireto: number): number {
  return custoDireto * (taxaCustoIndireto / 100);
}

export type CustoProdutoDetalhado = {
  ingredientes: number;
  insumos: number;
  maoDeObra: number;
  indireto: number;
  total: number;
};

export type OpcoesCusteio = {
  valorHora?: number;
  taxaCustoIndireto?: number;
  /** Receita a usar em vez da do produto (ex.: receita ajustada de um pedido). */
  receita?: ItemReceita[];
};

export function custoProdutoDetalhado(
  produto: Produto,
  ingredientes: Ingrediente[],
  materiais: Material[] = [],
  { valorHora = 0, taxaCustoIndireto = 0, receita }: OpcoesCusteio = {},
): CustoProdutoDetalhado {
  // Receita e mão de obra são do lote inteiro; o custo devolvido é de 1 unidade.
  // Materiais (embalagem, decoração) já são por unidade vendida.
  const rend = rendimentoDe(produto);
  const custoIng =
    (receita ?? produto.receita).reduce(
      (sum, item) => sum + custoItemReceita(item, ingredientes),
      0,
    ) / rend;
  const custoMat = (produto.materiaisNecessarios ?? []).reduce(
    (sum, item) => sum + custoItemMaterial(item, materiais),
    0,
  );
  const maoDeObra = custoMaoDeObra(produto.tempoPreparoHoras ?? 0, valorHora) / rend;
  const custoDireto = custoIng + custoMat + maoDeObra;
  const indireto = custoIndireto(custoDireto, taxaCustoIndireto);
  return {
    ingredientes: custoIng,
    insumos: custoMat,
    maoDeObra,
    indireto,
    total: custoDireto + indireto,
  };
}

export function custoProduto(
  produto: Produto,
  ingredientes: Ingrediente[],
  materiais: Material[] = [],
  opcoes: OpcoesCusteio = {},
): number {
  return custoProdutoDetalhado(produto, ingredientes, materiais, opcoes).total;
}

/** Custo de 1 unidade de um item de pedido, usando a receita ajustada (se houver). Para guardar no pedido. */
export function custoUnitarioItemPedido(
  item: { produtoId: string; receitaAjustada?: ItemReceita[] },
  produtos: Produto[],
  ingredientes: Ingrediente[],
  materiais: Material[],
  opcoes: OpcoesCusteio = {},
): number | undefined {
  const produto = produtos.find((p) => p.id === item.produtoId);
  if (!produto) return undefined;
  const total = custoProdutoDetalhado(produto, ingredientes, materiais, {
    ...opcoes,
    receita: item.receitaAjustada,
  }).total;
  return Math.round(total * 100) / 100;
}

export function precoSugerido(custo: number, margem = 0.6): number {
  return Math.ceil(custo / (1 - margem) / 50) * 50;
}

export function margemLucro(preco: number, custo: number): number {
  if (preco <= 0) return 0;
  return ((preco - custo) / preco) * 100;
}

export type ConsumoLinha = {
  ingredienteId: string;
  nome: string;
  quantidade: number;
  unidade: Unidade;
};

export function consumoDoPedido(
  pedido: Pedido,
  produtos: Produto[],
  ingredientes: Ingrediente[],
): ConsumoLinha[] {
  const mapa = new Map<string, ConsumoLinha>();

  for (const item of pedido.itens) {
    const produto = produtos.find((p) => p.id === item.produtoId);
    if (!produto) continue;

    const receita = item.receitaAjustada ?? produto.receita;
    const rend = rendimentoDe(produto);
    for (const r of receita) {
      const ing = ingredientes.find((i) => i.id === r.ingredienteId);
      if (!ing) continue;
      // Mesma regra do backend (services/consumo.ts): unidades de famílias
      // diferentes (massa/volume/unidade) não são convertíveis e são ignoradas.
      if (unidadeBase(r.unidade) !== unidadeBase(ing.unidade)) continue;
      const qty =
        (paraUnidadeIngrediente(r.quantidade, r.unidade, ing.unidade) *
          item.quantidade) /
        rend;
      const prev = mapa.get(ing.id);
      if (prev) {
        prev.quantidade += qty;
      } else {
        mapa.set(ing.id, {
          ingredienteId: ing.id,
          nome: ing.nome,
          quantidade: qty,
          unidade: ing.unidade,
        });
      }
    }
  }

  return [...mapa.values()];
}

export function formatQty(n: number, unidade: Unidade): string {
  const rounded =
    unidade === "un" ? Math.round(n) : Math.round(n * 1000) / 1000;
  return `${rounded} ${unidade}`;
}
