import * as XLSX from "xlsx";
import { mzn } from "./format";

export type RelatorioExportData = {
  empresa: string;
  periodo: string;
  geradoEm: string;
  kpis: {
    receita: number;
    despesas: number;
    lucro: number;
    ticketMedio: number;
    totalPedidos: number;
  };
  mesAMes?: { mes: string; receita: number; despesas: number; lucro: number; pedidos: number }[];
  topProdutos: { nome: string; quantidade: number }[];
  topClientes: { nome: string; total: number }[];
};

function nomeFicheiro(data: RelatorioExportData, ext: string) {
  const slug = data.periodo
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, "-");
  return `relatorio-bisky-${slug}.${ext}`;
}

export function exportarRelatorioExcel(data: RelatorioExportData) {
  const wb = XLSX.utils.book_new();

  const resumo = [
    { Indicador: "Período", Valor: data.periodo },
    { Indicador: "Receita", Valor: data.kpis.receita },
    { Indicador: "Despesas", Valor: data.kpis.despesas },
    { Indicador: "Lucro", Valor: data.kpis.lucro },
    { Indicador: "Ticket médio", Valor: Math.round(data.kpis.ticketMedio) },
    { Indicador: "Total de pedidos", Valor: data.kpis.totalPedidos },
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(resumo), "Resumo");

  if (data.mesAMes && data.mesAMes.length > 0) {
    const linhas = data.mesAMes.map((m) => ({
      Mês: m.mes,
      Receita: m.receita,
      Despesas: m.despesas,
      Lucro: m.lucro,
      Pedidos: m.pedidos,
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(linhas), "Mês a mês");
  }

  if (data.topProdutos.length > 0) {
    const linhas = data.topProdutos.map((p) => ({ Produto: p.nome, "Unidades vendidas": p.quantidade }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(linhas), "Produtos mais vendidos");
  }

  if (data.topClientes.length > 0) {
    const linhas = data.topClientes.map((c) => ({ Cliente: c.nome, "Total gasto": c.total }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(linhas), "Melhores clientes");
  }

  XLSX.writeFile(wb, nomeFicheiro(data, "xlsx"));
}

export async function exportarRelatorioPDF(data: RelatorioExportData) {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF();
  const corStrawberry: [number, number, number] = [230, 62, 92];

  doc.setFontSize(16);
  doc.setTextColor(...corStrawberry);
  doc.text(data.empresa || "Bisky", 14, 18);

  doc.setFontSize(11);
  doc.setTextColor(90, 90, 90);
  doc.text(`Relatório · ${data.periodo}`, 14, 26);
  doc.text(`Gerado em ${data.geradoEm}`, 14, 32);

  let cursorY = 40;

  autoTable(doc, {
    startY: cursorY,
    head: [["Indicador", "Valor"]],
    body: [
      ["Receita", mzn(data.kpis.receita)],
      ["Despesas", mzn(data.kpis.despesas)],
      ["Lucro", mzn(data.kpis.lucro)],
      ["Ticket médio", mzn(Math.round(data.kpis.ticketMedio))],
      ["Total de pedidos", String(data.kpis.totalPedidos)],
    ],
    theme: "striped",
    headStyles: { fillColor: corStrawberry },
    margin: { left: 14, right: 14 },
  });
  cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;

  if (data.mesAMes && data.mesAMes.length > 0) {
    doc.setFontSize(12);
    doc.setTextColor(30, 30, 30);
    doc.text("Mês a mês", 14, cursorY);
    autoTable(doc, {
      startY: cursorY + 4,
      head: [["Mês", "Receita", "Despesas", "Lucro", "Pedidos"]],
      body: data.mesAMes.map((m) => [
        m.mes,
        mzn(m.receita),
        mzn(m.despesas),
        mzn(m.lucro),
        String(m.pedidos),
      ]),
      theme: "striped",
      headStyles: { fillColor: corStrawberry },
      margin: { left: 14, right: 14 },
    });
    cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
  }

  if (data.topProdutos.length > 0) {
    doc.setFontSize(12);
    doc.setTextColor(30, 30, 30);
    doc.text("Produtos mais vendidos", 14, cursorY);
    autoTable(doc, {
      startY: cursorY + 4,
      head: [["Produto", "Unidades"]],
      body: data.topProdutos.map((p) => [p.nome, String(p.quantidade)]),
      theme: "striped",
      headStyles: { fillColor: corStrawberry },
      margin: { left: 14, right: 14 },
    });
    cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
  }

  if (data.topClientes.length > 0) {
    doc.setFontSize(12);
    doc.setTextColor(30, 30, 30);
    doc.text("Melhores clientes", 14, cursorY);
    autoTable(doc, {
      startY: cursorY + 4,
      head: [["Cliente", "Total gasto"]],
      body: data.topClientes.map((c) => [c.nome, mzn(c.total)]),
      theme: "striped",
      headStyles: { fillColor: corStrawberry },
      margin: { left: 14, right: 14 },
    });
  }

  doc.save(nomeFicheiro(data, "pdf"));
}
