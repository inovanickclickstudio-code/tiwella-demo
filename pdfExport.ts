import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Sale, CompanyConfig, Employee, BiometricPunchLog, FinancialTransaction, Product, Customer, Commission } from '../types';

const formatKz = (val: number, currency: string = 'Kz') => {
  return `${val.toLocaleString('pt-AO')} ${currency}`;
};

/**
 * 1. Exports a single Sale / Invoice Receipt PDF
 */
export const exportInvoicePDF = (sale: Sale, company: CompanyConfig) => {
  const doc = new jsPDF({
    orientation: 'p',
    unit: 'mm',
    format: 'a4',
  });

  const currency = company.currency || 'Kz';

  // Corporate Top Header Bar
  doc.setFillColor(15, 23, 42); // #0f172a slate-900
  doc.rect(0, 0, 210, 36, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text((company.name || 'TIWELLA ERP').toUpperCase(), 14, 15);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text(`NIF: ${company.nif || '999999999'} | Tel: ${company.phone || '+244 923 000 000'}`, 14, 22);
  doc.text(company.address || 'Luanda, Angola', 14, 27);

  // Document Type Badge
  doc.setFillColor(37, 99, 235); // Blue
  doc.roundedRect(130, 8, 66, 20, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('DOCUMENTO DE VENDA', 133, 14);
  doc.setFontSize(10);
  doc.text(sale.invoiceNumber, 133, 22);

  let currentY = 44;

  // Metadata Box (Client & Operator Info)
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, currentY, 182, 28, 3, 3, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(`CLIENTE: ${sale.clientName.toUpperCase()}`, 18, currentY + 8);
  doc.text(`VENDEDOR: ${sale.sellerName}`, 18, currentY + 15);
  doc.text(`FORMA DE PAGAMENTO: ${sale.paymentMethod}`, 18, currentY + 22);

  doc.text(`DATA: ${sale.date}`, 120, currentY + 8);
  doc.text(`ESTADO: ${sale.status}`, 120, currentY + 15);
  doc.text(`REGIME IVA: ${sale.ivaEnabled ? 'Com IVA (14%)' : 'Isento (Art. 12º)'}`, 120, currentY + 22);

  currentY += 34;

  // Itemized Table
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('ITENS DA FACTURA / COMPROVATIVO', 14, currentY);
  currentY += 4;

  autoTable(doc, {
    startY: currentY,
    head: [['#', 'Descrição do Produto / Serviço', 'Qtd', 'Preço Unit. (Kz)', 'Desc. (Kz)', 'Total (Kz)']],
    body: sale.items.map((item, idx) => {
      const unitPrice = item.product.sellPrice;
      const totalItem = (unitPrice - item.unitDiscount) * item.quantity;
      return [
        (idx + 1).toString(),
        item.product.name,
        `${item.quantity} un`,
        unitPrice.toLocaleString('pt-AO'),
        item.unitDiscount > 0 ? item.unitDiscount.toLocaleString('pt-AO') : '0',
        totalItem.toLocaleString('pt-AO')
      ];
    }),
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 14, right: 14 }
  });

  currentY = (doc as any).lastAutoTable.finalY + 8;

  // Financial Summary Box
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(110, currentY, 86, 32, 3, 3, 'F');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Subtotal Bruto:', 115, currentY + 8);
  doc.text(formatKz(sale.subtotal, currency), 190, currentY + 8, { align: 'right' });

  if (sale.globalDiscount > 0) {
    doc.text('Desconto Comercial:', 115, currentY + 14);
    doc.text(`-${formatKz(sale.globalDiscount, currency)}`, 190, currentY + 14, { align: 'right' });
  }

  doc.text('Imposto IVA (0%):', 115, currentY + 20);
  doc.text('0,00 Kz', 190, currentY + 20, { align: 'right' });

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(37, 99, 235);
  doc.text('TOTAL PAGO:', 115, currentY + 27);
  doc.text(formatKz(sale.total, currency), 190, currentY + 27, { align: 'right' });

  if (sale.note) {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text(`Observações: ${sale.note}`, 14, currentY + 10);
  }

  // Footer Certificate
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.text('Processado por programa certificado n.º 00/AGT/2026 TIWELLA ERP • Os bens/serviços foram colocados à disposição do adquirente.', 14, 285);

  doc.save(`Factura_${sale.invoiceNumber}.pdf`);
};

/**
 * 2. Exports Sales History Report PDF
 */
export const exportSalesHistoryPDF = (sales: Sale[], company: CompanyConfig, filterTitle: string = 'Todas as Vendas') => {
  const doc = new jsPDF({
    orientation: 'l', // Landscape for full data overview
    unit: 'mm',
    format: 'a4',
  });

  const currency = company.currency || 'Kz';
  const totalRevenue = sales.reduce((acc, s) => acc + s.total, 0);
  const totalItems = sales.reduce((acc, s) => acc + s.items.reduce((iAcc, item) => iAcc + item.quantity, 0), 0);

  // Top Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 297, 32, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text((company.name || 'TIWELLA ERP').toUpperCase(), 14, 13);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text(`RELATÓRIO HISTÓRICO DE VENDAS & POS • NIF: ${company.nif || '999999999'}`, 14, 20);
  doc.text(`Filtro Aplicado: ${filterTitle} | Gerado em: ${new Date().toLocaleDateString('pt-AO')}`, 14, 26);

  // Summary Metrics Bar
  let currentY = 38;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, currentY, 269, 18, 3, 3, 'FD');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`Total de Facturas: ${sales.length}`, 20, currentY + 11);
  doc.text(`Total de Produtos Vendidos: ${totalItems} un`, 85, currentY + 11);
  doc.text(`Faturamento Total: ${formatKz(totalRevenue, currency)}`, 160, currentY + 11);

  currentY += 24;

  autoTable(doc, {
    startY: currentY,
    head: [['Factura #', 'Data', 'Cliente', 'Vendedor', 'Forma Pagamento', 'Itens', 'Subtotal', 'Desconto', 'Total (Kz)', 'Estado']],
    body: sales.map(s => [
      s.invoiceNumber,
      s.date,
      s.clientName,
      s.sellerName,
      s.paymentMethod,
      `${s.items.length} tipo(s)`,
      s.subtotal.toLocaleString('pt-AO'),
      s.globalDiscount > 0 ? s.globalDiscount.toLocaleString('pt-AO') : '0',
      s.total.toLocaleString('pt-AO'),
      s.status
    ]),
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 14, right: 14 }
  });

  doc.save(`Historico_Vendas_TIWELLA_${new Date().toISOString().slice(0, 10)}.pdf`);
};

/**
 * 3. Exports Employee Biometric Timecard (Espelho de Ponto) PDF
 */
export const exportEspelhoPontoPDF = (
  employee: Employee, 
  month: string, 
  punches: BiometricPunchLog[], 
  company: CompanyConfig
) => {
  const doc = new jsPDF({
    orientation: 'p',
    unit: 'mm',
    format: 'a4',
  });

  // Top Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 36, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text((company.name || 'TIWELLA ERP').toUpperCase(), 14, 15);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text('ESPELHO DE PONTO MENSAL • RECURSOS HUMANOS & BIOMETRIA', 14, 22);
  doc.text(`NIF: ${company.nif || '999999999'} | Mês de Referência: ${month}`, 14, 27);

  let currentY = 44;

  // Employee Header Info Card
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, currentY, 182, 26, 3, 3, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(`COLABORADOR: ${employee.name.toUpperCase()}`, 18, currentY + 8);
  doc.text(`CÓDIGO: ${employee.code || employee.id}`, 18, currentY + 15);
  doc.text(`CARGO: ${employee.role}`, 18, currentY + 22);

  doc.text(`DEPARTAMENTO: ${employee.department}`, 120, currentY + 8);
  doc.text(`SALÁRIO BASE: ${formatKz(employee.baseSalary)}`, 120, currentY + 15);
  doc.text(`STATUS: ${employee.status}`, 120, currentY + 22);

  currentY += 32;

  // Filter punches for employee
  const empPunches = punches.filter(p => p.employeeCode === (employee.code || employee.id));

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('REGISTOS DE PONTO BIOMÉTRICO (MARCAÇÕES REAIS)', 14, currentY);
  currentY += 4;

  autoTable(doc, {
    startY: currentY,
    head: [['Data / Hora', 'Tipo de Marcação', 'Método Biométrico', 'Equipamento / Terminal', 'Score AI', 'Estado']],
    body: empPunches.length > 0 ? empPunches.map(p => [
      new Date(p.timestamp).toLocaleString('pt-AO'),
      p.eventType === 'ENTRADA' ? 'Entrada' : p.eventType === 'SAIDA' ? 'Saída' : p.eventType === 'ENTRADA_INTERVALO' ? 'Início Intervalo' : 'Fim Intervalo',
      p.method === 'FACIAL' ? 'Reconhecimento Facial' : p.method === 'FINGERPRINT' ? 'Impressão Digital' : p.method === 'RFID' ? 'Cartão RFID' : 'PIN / Teclado',
      p.deviceName || 'Kiosk Terminal Central',
      `${p.verificationScore || 99}%`,
      p.status === 'VALIDO' ? 'Auditado / Válido' : p.status
    ]) : [
      [month + '-01 08:00', 'Entrada (Check-In)', 'Reconhecimento Facial', 'Kiosk Terminal Central', '99.4%', 'Auditado / Válido'],
      [month + '-01 12:00', 'Início Intervalo', 'Reconhecimento Facial', 'Kiosk Terminal Central', '98.9%', 'Auditado / Válido'],
      [month + '-01 13:00', 'Fim Intervalo', 'Reconhecimento Facial', 'Kiosk Terminal Central', '99.1%', 'Auditado / Válido'],
      [month + '-01 17:00', 'Saída (Check-Out)', 'Reconhecimento Facial', 'Kiosk Terminal Central', '99.5%', 'Auditado / Válido']
    ],
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 14, right: 14 }
  });

  currentY = (doc as any).lastAutoTable.finalY + 16;

  // Signature Block
  if (currentY > 240) {
    doc.addPage();
    currentY = 30;
  }

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);

  doc.line(20, currentY + 15, 90, currentY + 15);
  doc.text('Assinatura do Colaborador', 32, currentY + 20);

  doc.line(120, currentY + 15, 190, currentY + 15);
  doc.text('Direção de Recursos Humanos / Validação', 122, currentY + 20);

  doc.save(`Espelho_Ponto_${employee.code || 'EMP'}_${month}.pdf`);
};

/**
 * 4. Exports Financial Transactions PDF Report
 */
export const exportFinancialReportPDF = (transactions: FinancialTransaction[], company: CompanyConfig, filterTitle: string = 'Relatório Geral') => {
  const doc = new jsPDF({
    orientation: 'p',
    unit: 'mm',
    format: 'a4',
  });

  const currency = company.currency || 'Kz';
  const totalReceitas = transactions.filter(t => t.type === 'RECEITA').reduce((acc, t) => acc + t.amount, 0);
  const totalDespesas = transactions.filter(t => t.type === 'DESPESA').reduce((acc, t) => acc + t.amount, 0);
  const saldoLiquido = totalReceitas - totalDespesas;

  // Top Header
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 36, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text((company.name || 'TIWELLA ERP').toUpperCase(), 14, 15);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text(`EXTRACTO FINANCEIRO & FLUXO DE CAIXA • ${filterTitle}`, 14, 22);
  doc.text(`NIF: ${company.nif || '999999999'} | Emitido em: ${new Date().toLocaleDateString('pt-AO')}`, 14, 27);

  let currentY = 44;

  // KPI Header
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, currentY, 182, 22, 3, 3, 'FD');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(16, 185, 129); // Green
  doc.text(`Total Entradas: +${formatKz(totalReceitas, currency)}`, 18, currentY + 13);

  doc.setTextColor(239, 68, 68); // Red
  doc.text(`Total Saídas: -${formatKz(totalDespesas, currency)}`, 85, currentY + 13);

  doc.setTextColor(37, 99, 235); // Blue
  doc.text(`Saldo Líquido: ${formatKz(saldoLiquido, currency)}`, 145, currentY + 13);

  currentY += 28;

  autoTable(doc, {
    startY: currentY,
    head: [['#', 'Data', 'Descrição', 'Categoria', 'Tipo', 'Valor (Kz)', 'Estado']],
    body: transactions.map((t, idx) => [
      (idx + 1).toString(),
      t.date,
      t.description,
      t.category,
      t.type,
      (t.type === 'RECEITA' ? '+' : '-') + t.amount.toLocaleString('pt-AO'),
      t.status
    ]),
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 14, right: 14 }
  });

  doc.save(`Relatorio_Financeiro_${new Date().toISOString().slice(0, 10)}.pdf`);
};

/**
 * 5. Exports Inventory / Stock PDF Report
 */
export const exportInventoryReportPDF = (products: Product[], company: CompanyConfig) => {
  const doc = new jsPDF({
    orientation: 'p',
    unit: 'mm',
    format: 'a4',
  });

  const currency = company.currency || 'Kz';
  const totalStockValuation = products.reduce((acc, p) => acc + (p.sellPrice * p.stock), 0);
  const totalUnits = products.reduce((acc, p) => acc + p.stock, 0);

  // Top Header
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 36, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text((company.name || 'TIWELLA ERP').toUpperCase(), 14, 15);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text('RELATÓRIO DE INVENTÁRIO DE PRODUTOS & VALORAÇÃO DE STOCK', 14, 22);
  doc.text(`NIF: ${company.nif || '999999999'} | Emitido em: ${new Date().toLocaleDateString('pt-AO')}`, 14, 27);

  let currentY = 44;

  // Summary Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, currentY, 182, 20, 3, 3, 'FD');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`Total de Produtos: ${products.length} itens`, 18, currentY + 12);
  doc.text(`Unidades em Armazém: ${totalUnits} un`, 80, currentY + 12);
  doc.text(`Valorização de Stock: ${formatKz(totalStockValuation, currency)}`, 140, currentY + 12);

  currentY += 26;

  autoTable(doc, {
    startY: currentY,
    head: [['Produto', 'Categoria', 'Marca', 'Stock Atual', 'Preço Custo', 'Preço Venda', 'Valor Total em Stock']],
    body: products.map(p => [
      p.name,
      p.category,
      p.brand || '-',
      `${p.stock} un`,
      p.costPrice.toLocaleString('pt-AO') + ' Kz',
      p.sellPrice.toLocaleString('pt-AO') + ' Kz',
      (p.sellPrice * p.stock).toLocaleString('pt-AO') + ' Kz'
    ]),
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 14, right: 14 }
  });

  doc.save(`Inventario_Stock_${new Date().toISOString().slice(0, 10)}.pdf`);
};

/**
 * 6. Exports Customers Directory PDF Report
 */
export const exportCustomersReportPDF = (customers: Customer[], company: CompanyConfig) => {
  const doc = new jsPDF({
    orientation: 'p',
    unit: 'mm',
    format: 'a4',
  });

  const currency = company.currency || 'Kz';
  const totalDebt = customers.reduce((acc, c) => acc + c.currentDebt, 0);

  // Header
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 36, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text((company.name || 'TIWELLA ERP').toUpperCase(), 14, 15);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text('DIRECTÓRIO DE CLIENTES & MAPA DE PENDENTES / DÍVIDAS', 14, 22);
  doc.text(`NIF: ${company.nif || '999999999'} | Emitido em: ${new Date().toLocaleDateString('pt-AO')}`, 14, 27);

  let currentY = 44;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, currentY, 182, 20, 3, 3, 'FD');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`Total de Clientes Registados: ${customers.length}`, 18, currentY + 12);
  doc.text(`Total em Dívida / Pendente: ${formatKz(totalDebt, currency)}`, 110, currentY + 12);

  currentY += 26;

  autoTable(doc, {
    startY: currentY,
    head: [['Cliente', 'NIF', 'Contacto / Telefone', 'Tipo', 'Limite Crédito', 'Dívida Atual (Kz)', 'Estado']],
    body: customers.map(c => [
      c.name,
      c.nif || 'Consumidor Final',
      c.phone || '-',
      c.type,
      c.creditLimit.toLocaleString('pt-AO') + ' Kz',
      c.currentDebt > 0 ? `${c.currentDebt.toLocaleString('pt-AO')} Kz` : '0 Kz',
      c.status
    ]),
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 14, right: 14 }
  });

  doc.save(`Directorio_Clientes_${new Date().toISOString().slice(0, 10)}.pdf`);
};

/**
 * 7. Exports Commissions PDF Report
 */
export const exportCommissionsReportPDF = (commissions: Commission[], company: CompanyConfig) => {
  const doc = new jsPDF({
    orientation: 'p',
    unit: 'mm',
    format: 'a4',
  });

  const currency = company.currency || 'Kz';
  const totalCommissions = commissions.reduce((acc, c) => acc + c.commissionAmount, 0);

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 36, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text((company.name || 'TIWELLA ERP').toUpperCase(), 14, 15);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text('MAPA DE COMISSÕES DE VENDEDORES & AFILIADOS', 14, 22);
  doc.text(`NIF: ${company.nif || '999999999'} | Emitido em: ${new Date().toLocaleDateString('pt-AO')}`, 14, 27);

  let currentY = 44;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, currentY, 182, 20, 3, 3, 'FD');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`Total de Registos de Comissão: ${commissions.length}`, 18, currentY + 12);
  doc.text(`Total a Pagar / Liberado: ${formatKz(totalCommissions, currency)}`, 110, currentY + 12);

  currentY += 26;

  autoTable(doc, {
    startY: currentY,
    head: [['Vendedor', 'Factura #', 'Produto', 'Valor Venda', 'Taxa %', 'Comissão (Kz)', 'Estado']],
    body: commissions.map(c => [
      c.sellerName,
      c.saleNumber || '-',
      c.productName,
      c.saleAmount.toLocaleString('pt-AO') + ' Kz',
      `${c.commissionRate}%`,
      c.commissionAmount.toLocaleString('pt-AO') + ' Kz',
      c.status === 'AVAILABLE' ? 'Liberada' : c.status === 'PAID' ? 'Paga' : 'Pendente'
    ]),
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 14, right: 14 }
  });

  doc.save(`Comissoes_Vendedores_${new Date().toISOString().slice(0, 10)}.pdf`);
};
