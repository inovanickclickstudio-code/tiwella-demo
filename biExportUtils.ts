import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export interface BIPeriodFilter {
  preset: string;
  startDate: string;
  endDate: string;
}

export interface BIReportData {
  company: {
    name: string;
    nif: string;
    phone: string;
    email: string;
    address: string;
    currency: string;
  };
  periodText: string;
  kpis: {
    grossRevenue: number;
    revenueGrowth: number;
    netProfit: number;
    netMargin: number;
    accountsReceivable: number;
    debtorClientsCount: number;
    overdueAmount: number;
    activeClientsCount: number;
    newClientsCount: number;
    recurringClientsCount: number;
  };
  documents: {
    invoicesCount: number;
    receiptsCount: number;
    proformasCount: number;
    creditNotesCount: number;
    totalIssued: number;
    totalPaid: number;
    totalPending: number;
  };
  productsRanking: Array<{
    name: string;
    category: string;
    qtySold: number;
    revenue: number;
    profit: number;
    stock: number;
    statusBadge: string;
  }>;
  customersRanking: Array<{
    name: string;
    purchasesCount: number;
    totalSpent: number;
    phone: string;
    nif: string;
    classification: string;
    region: string;
  }>;
  salesTeamRanking: Array<{
    position: number;
    name: string;
    role: string;
    salesCount: number;
    totalAmount: number;
    targetPercent: number;
    goalAchieved: boolean;
    commissionAmount: number;
  }>;
  commissionsList: Array<{
    sellerName: string;
    type: 'VENDEDOR' | 'AFILIADO';
    totalSold: number;
    commissionRate: number;
    commissionAmount: number;
    status: 'LIBERADA' | 'EM PROGRESSO' | 'BLOQUEADA';
  }>;
  regionsData: Array<{
    province: string;
    salesCount: number;
    totalRevenue: number;
    topProduct: string;
  }>;
  paymentMethods: Array<{
    method: string;
    amount: number;
    transactionsCount: number;
    percent: number;
  }>;
}

/**
 * Generates an Executive Corporate PDF for CEO / Board of Directors
 */
export const exportBIPDFReport = (data: BIReportData) => {
  const doc = new jsPDF({
    orientation: 'p',
    unit: 'mm',
    format: 'a4',
  });

  const currency = data.company.currency || 'Kz';
  const fmt = (val: number) => `${val.toLocaleString('pt-AO')} ${currency}`;

  // Header Banner Background
  doc.setFillColor(15, 23, 42); // #0f172a navy
  doc.rect(0, 0, 210, 38, 'F');

  // Company Name & Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(data.company.name.toUpperCase(), 14, 15);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text('CENTRAL DE BUSINESS INTELLIGENCE & RELATÓRIO ESTRATÉGICO', 14, 22);
  doc.text(`NIF: ${data.company.nif} | Contacto: ${data.company.phone}`, 14, 28);

  // Period Badge
  doc.setFillColor(37, 99, 235); // Blue
  doc.roundedRect(130, 10, 66, 18, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('PERÍODO DA ANÁLISE', 133, 16);
  doc.setFontSize(9);
  doc.text(data.periodText.toUpperCase(), 133, 23);

  let currentY = 46;

  // Executive Summary Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, currentY, 182, 32, 4, 4, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('1. RESUMO EXECUTIVO DE DESEMPENHO', 18, currentY + 8);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);

  const kpiRow1 = `• Faturamento Bruto: ${fmt(data.kpis.grossRevenue)} (${data.kpis.revenueGrowth >= 0 ? '+' : ''}${data.kpis.revenueGrowth}% vs período anterior)`;
  const kpiRow2 = `• Lucro Líquido Real: ${fmt(data.kpis.netProfit)} (Margem Líquida: ${data.kpis.netMargin}%)`;
  const kpiRow3 = `• Contas a Receber: ${fmt(data.kpis.accountsReceivable)} (${data.kpis.debtorClientsCount} cliente(s) em atraso)`;
  const kpiRow4 = `• Base de Clientes: ${data.kpis.activeClientsCount} Ativos (+${data.kpis.newClientsCount} Novos | ${data.kpis.recurringClientsCount} Recorrentes)`;

  doc.text(kpiRow1, 18, currentY + 15);
  doc.text(kpiRow2, 18, currentY + 20);
  doc.text(kpiRow3, 18, currentY + 25);
  doc.text(kpiRow4, 105, currentY + 15);

  currentY += 38;

  // Table 1: Top Products Ranking
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('2. DESEMPENHO DE PRODUTOS & MATERIAIS', 14, currentY);
  currentY += 4;

  autoTable(doc, {
    startY: currentY,
    head: [['Produto', 'Categoria', 'Qtd Vendida', 'Receita (Kz)', 'Lucro (Kz)', 'Stock', 'Status']],
    body: data.productsRanking.slice(0, 8).map(p => [
      p.name,
      p.category,
      `${p.qtySold} un`,
      p.revenue.toLocaleString('pt-AO'),
      p.profit.toLocaleString('pt-AO'),
      `${p.stock} un`,
      p.statusBadge
    ]),
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 14, right: 14 }
  });

  currentY = (doc as any).lastAutoTable.finalY + 10;

  // Table 2: Top Buyers Ranking
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('3. RANKING DOS MELHORES CLIENTES', 14, currentY);
  currentY += 4;

  autoTable(doc, {
    startY: currentY,
    head: [['Cliente', 'NIF', 'Região / Província', 'Compras', 'Total Gasto (Kz)', 'Classificação']],
    body: data.customersRanking.slice(0, 8).map(c => [
      c.name,
      c.nif || '999999999',
      c.region || 'Luanda',
      `${c.purchasesCount} compra(s)`,
      c.totalSpent.toLocaleString('pt-AO'),
      c.classification
    ]),
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 14, right: 14 }
  });

  currentY = (doc as any).lastAutoTable.finalY + 10;

  // New Page for Sales Team, Geo BI, and Commissions
  doc.addPage();
  currentY = 20;

  // Table 3: Sales Team Ranking
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('4. RANKING DA EQUIPA COMERCIAL & VENDEDORES', 14, currentY);
  currentY += 4;

  autoTable(doc, {
    startY: currentY,
    head: [['Posição', 'Vendedor', 'Cargo', 'Vendas', 'Valor Vendido (Kz)', 'Meta %', 'Comissão (Kz)']],
    body: data.salesTeamRanking.map(v => [
      `#${v.position} ${v.position === 1 ? '🥇' : v.position === 2 ? '🥈' : v.position === 3 ? '🥉' : ''}`,
      v.name,
      v.role,
      `${v.salesCount} venda(s)`,
      v.totalAmount.toLocaleString('pt-AO'),
      `${v.targetPercent}% ${v.goalAchieved ? '(Meta Atingida)' : ''}`,
      v.commissionAmount.toLocaleString('pt-AO')
    ]),
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 14, right: 14 }
  });

  currentY = (doc as any).lastAutoTable.finalY + 10;

  // Table 4: Geo BI
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('5. ANÁLISE GEOGRÁFICA (GEO BI - REGIÕES E PROVÍNCIAS)', 14, currentY);
  currentY += 4;

  autoTable(doc, {
    startY: currentY,
    head: [['Região / Província', 'Nº de Vendas', 'Receita Gerada (Kz)', 'Produto Mais Comprado na Região']],
    body: data.regionsData.map(r => [
      r.province,
      `${r.salesCount} venda(s)`,
      r.totalRevenue.toLocaleString('pt-AO'),
      r.topProduct
    ]),
    theme: 'grid',
    headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8 },
    margin: { left: 14, right: 14 }
  });

  currentY = (doc as any).lastAutoTable.finalY + 10;

  // Table 5: Commissions Analysis
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('6. PAINEL ANALÍTICO DE COMISSÕES', 14, currentY);
  currentY += 4;

  autoTable(doc, {
    startY: currentY,
    head: [['Funcionário', 'Tipo', 'Total Vendido (Kz)', 'Taxa (%)', 'Comissão Calculada (Kz)', 'Estado']],
    body: data.commissionsList.map(c => [
      c.sellerName,
      c.type,
      c.totalSold.toLocaleString('pt-AO'),
      `${c.commissionRate}%`,
      c.commissionAmount.toLocaleString('pt-AO'),
      c.status
    ]),
    theme: 'grid',
    headStyles: { fillColor: [139, 92, 246], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8 },
    margin: { left: 14, right: 14 }
  });

  currentY = (doc as any).lastAutoTable.finalY + 15;

  // Footer Signature Block
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`Documento gerado automaticamente por TIWELLA ERP BI Center em ${new Date().toLocaleString('pt-PT')}`, 14, 280);
  doc.text('Página 2 de 2 - Documento de Uso Interno e Estratégico', 130, 280);

  // Save PDF file
  const fileName = `TIWELLA_ERP_BI_Executive_Report_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
};

/**
 * Generates Multi-Sheet Excel (.xlsx) Workbook
 */
export const exportBIExcelWorkbook = (data: BIReportData) => {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Resumo Executivo
  const summarySheetData = [
    { Indicador: 'Empresa', Valor: data.company.name },
    { Indicador: 'NIF', Valor: data.company.nif },
    { Indicador: 'Período do Relatório', Valor: data.periodText },
    { Indicador: 'Data de Emissão', Valor: new Date().toLocaleString('pt-PT') },
    { Indicador: 'Faturamento Bruto (Kz)', Valor: data.kpis.grossRevenue },
    { Indicador: 'Crescimento de Receita (%)', Valor: `${data.kpis.revenueGrowth}%` },
    { Indicador: 'Lucro Líquido Real (Kz)', Valor: data.kpis.netProfit },
    { Indicador: 'Margem Líquida (%)', Valor: `${data.kpis.netMargin}%` },
    { Indicador: 'Contas a Receber / Dívidas (Kz)', Valor: data.kpis.accountsReceivable },
    { Indicador: 'Clientes Devedores em Atraso', Valor: data.kpis.debtorClientsCount },
    { Indicador: 'Clientes Ativos Totais', Valor: data.kpis.activeClientsCount },
    { Indicador: 'Novos Clientes no Período', Valor: data.kpis.newClientsCount },
    { Indicador: 'Total de Faturas Emitidas', Valor: data.documents.invoicesCount },
    { Indicador: 'Total Recebido (Kz)', Valor: data.documents.totalPaid },
    { Indicador: 'Total Pendente (Kz)', Valor: data.documents.totalPending }
  ];
  const wsSummary = XLSX.utils.json_to_sheet(summarySheetData);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumo Executivo');

  // Sheet 2: Produtos
  const productsSheetData = data.productsRanking.map(p => ({
    'Nome do Produto': p.name,
    'Categoria': p.category,
    'Quantidade Vendida': p.qtySold,
    'Receita Gerada (Kz)': p.revenue,
    'Lucro Obtido (Kz)': p.profit,
    'Stock Atual': p.stock,
    'Alerta / Estado': p.statusBadge
  }));
  const wsProducts = XLSX.utils.json_to_sheet(productsSheetData);
  XLSX.utils.book_append_sheet(wb, wsProducts, 'Produtos');

  // Sheet 3: Clientes
  const customersSheetData = data.customersRanking.map(c => ({
    'Nome do Cliente': c.name,
    'NIF': c.nif,
    'Contacto': c.phone,
    'Região': c.region,
    'Nº de Compras': c.purchasesCount,
    'Total Gasto (Kz)': c.totalSpent,
    'Classificação': c.classification
  }));
  const wsCustomers = XLSX.utils.json_to_sheet(customersSheetData);
  XLSX.utils.book_append_sheet(wb, wsCustomers, 'Clientes');

  // Sheet 4: Vendedores
  const salesTeamSheetData = data.salesTeamRanking.map(v => ({
    'Posição': v.position,
    'Vendedor': v.name,
    'Cargo': v.role,
    'Nº de Vendas': v.salesCount,
    'Valor Vendido (Kz)': v.totalAmount,
    'Atingimento Meta (%)': v.targetPercent,
    'Meta Concluída': v.goalAchieved ? 'SIM' : 'NÃO',
    'Comissão Estimada (Kz)': v.commissionAmount
  }));
  const wsSalesTeam = XLSX.utils.json_to_sheet(salesTeamSheetData);
  XLSX.utils.book_append_sheet(wb, wsSalesTeam, 'Vendedores');

  // Sheet 5: Regiões (Geo BI)
  const regionsSheetData = data.regionsData.map(r => ({
    'Região / Província': r.province,
    'Quantidade de Vendas': r.salesCount,
    'Receita Gerada (Kz)': r.totalRevenue,
    'Produto Líder na Região': r.topProduct
  }));
  const wsRegions = XLSX.utils.json_to_sheet(regionsSheetData);
  XLSX.utils.book_append_sheet(wb, wsRegions, 'Regiões');

  // Sheet 6: Comissões
  const commissionsSheetData = data.commissionsList.map(c => ({
    'Funcionário': c.sellerName,
    'Tipo': c.type,
    'Total Vendido (Kz)': c.totalSold,
    'Taxa de Comissão (%)': c.commissionRate,
    'Comissão Calculada (Kz)': c.commissionAmount,
    'Estado da Comissão': c.status
  }));
  const wsCommissions = XLSX.utils.json_to_sheet(commissionsSheetData);
  XLSX.utils.book_append_sheet(wb, wsCommissions, 'Comissões');

  // Sheet 7: Métodos de Pagamento
  const paymentsSheetData = data.paymentMethods.map(pm => ({
    'Método de Pagamento': pm.method,
    'Valor Total (Kz)': pm.amount,
    'Nº de Operações': pm.transactionsCount,
    'Percentual (%)': `${pm.percent}%`
  }));
  const wsPayments = XLSX.utils.json_to_sheet(paymentsSheetData);
  XLSX.utils.book_append_sheet(wb, wsPayments, 'Métodos de Pagamento');

  // Write workbook
  const fileName = `TIWELLA_ERP_BI_Analytics_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, fileName);
};
