import React, { useState } from 'react';
import { 
  Database, 
  Download, 
  Upload, 
  RefreshCw, 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  X, 
  Layers, 
  FileCheck 
} from 'lucide-react';
import { useERP } from '../../context/ERPContext';
import { BackupRecord } from '../../types';

const INITIAL_BACKUPS: BackupRecord[] = [
  { id: 'bk-1', timestamp: '2026-08-07 23:00', filename: 'tiwella_backup_full_2026-08-07.json', size: '2.4 MB', type: 'FULL', author: 'Sistema (Auto)', status: 'SUCCESS' },
  { id: 'bk-2', timestamp: '2026-08-06 23:00', filename: 'tiwella_backup_full_2026-08-06.json', size: '2.3 MB', type: 'FULL', author: 'Sistema (Auto)', status: 'SUCCESS' },
  { id: 'bk-3', timestamp: '2026-08-05 14:15', filename: 'tiwella_products_2026-08-05.json', size: '850 KB', type: 'PRODUCTS', author: 'Dr. António Silva', status: 'SUCCESS' },
];

export const TabBackupImportacao: React.FC = () => {
  const { exportBackupData, restoreBackupData, showToast } = useERP();

  // Backup History
  const [backupList, setBackupList] = useState<BackupRecord[]>(INITIAL_BACKUPS);
  const [autoBackupEnabled, setAutoBackupEnabled] = useState(true);
  const [autoBackupTime, setAutoBackupTime] = useState('23:00');

  // Excel / CSV Data Import Engine State
  const [importEntity, setImportEntity] = useState<'PRODUTOS' | 'CLIENTES' | 'FUNCIONARIOS'>('PRODUTOS');
  const [importedRowsCount, setImportedRowsCount] = useState<number | null>(null);
  const [isProcessingImport, setIsProcessingImport] = useState(false);
  const [fileSelectedName, setFileSelectedName] = useState<string | null>(null);

  // Trigger manual immediate backup
  const handleCreateManualBackup = () => {
    exportBackupData();
    const newRecord: BackupRecord = {
      id: `bk-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      filename: `tiwella_backup_manual_${new Date().toISOString().split('T')[0]}.json`,
      size: '2.5 MB',
      type: 'FULL',
      author: 'Utilizador Atual',
      status: 'SUCCESS'
    };
    setBackupList(prev => [newRecord, ...prev]);
  };

  // Restore file picker
  const handleFileRestoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (confirm(`Confirma a restauração do ficheiro "${file.name}"? Todos os dados atuais do ERP serão atualizados.`)) {
        restoreBackupData(file);
      }
    }
  };

  // Excel / CSV Import Simulator
  const handleExcelFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileSelectedName(file.name);
      setIsProcessingImport(true);
      setTimeout(() => {
        setIsProcessingImport(false);
        setImportedRowsCount(14); // Sample rows detected
        showToast(`Ficheiro "${file.name}" analisado! 14 registos válidos detetados.`);
      }, 1200);
    }
  };

  const handleExecuteImportData = () => {
    if (!importedRowsCount) return;
    showToast(`Sucesso! ${importedRowsCount} registos de ${importEntity} foram importados para o TIWELLA ERP.`, 'success');
    setFileSelectedName(null);
    setImportedRowsCount(null);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* HEADER */}
      <div>
        <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase flex items-center gap-2">
          <Database className="w-5 h-5 text-blue-500" />
          <span>Cópias de Segurança (Backup) & Importação Inteligente de Dados</span>
        </h2>
        <p className="text-xs font-semibold text-slate-400 mt-1">
          Exporte ou restaure o banco de dados completo do TIWELLA ERP ou importe produtos e clientes através de ficheiros Excel/CSV.
        </p>
      </div>

      {/* SECTION 1: MANUAL BACKUP & RESTORE CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        
        {/* Export Card */}
        <div className="p-6 bg-slate-50 dark:bg-slate-800/40 rounded-3xl border border-slate-200 dark:border-slate-700/60 space-y-4 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400 flex items-center justify-center font-bold mb-3">
              <Download className="w-5 h-5" />
            </div>
            <h3 className="font-black text-sm text-slate-900 dark:text-white uppercase">
              Gerar Cópia de Segurança (.json)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Gera um ficheiro codificado contendo todos os produtos, vendas, dados de clientes, histórico de transações e logs biométricos.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCreateManualBackup}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Descarregar Cópia Agora</span>
          </button>
        </div>

        {/* Restore Card */}
        <div className="p-6 bg-slate-50 dark:bg-slate-800/40 rounded-3xl border border-slate-200 dark:border-slate-700/60 space-y-4 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-400 flex items-center justify-center font-bold mb-3">
              <Upload className="w-5 h-5" />
            </div>
            <h3 className="font-black text-sm text-slate-900 dark:text-white uppercase">
              Restaurar de Ficheiro de Backup
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Selecione um ficheiro de backup (.json) descarregado anteriormente para restaurar a base de dados do sistema.
            </p>
          </div>

          <label className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-2xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all">
            <Upload className="w-4 h-4" />
            <span>Selecionar Ficheiro JSON</span>
            <input
              type="file"
              accept=".json"
              onChange={handleFileRestoreChange}
              className="hidden"
            />
          </label>
        </div>

      </div>

      {/* SECTION 2: AUTOMATIC BACKUP SCHEDULING */}
      <div className="p-5 bg-slate-50 dark:bg-slate-800/30 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
        <h4 className="text-xs font-black uppercase text-slate-700 dark:text-slate-300">
          Agendamento Automático de Backups Locais:
        </h4>
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="chkAutoBk"
              checked={autoBackupEnabled}
              onChange={(e) => setAutoBackupEnabled(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded cursor-pointer"
            />
            <label htmlFor="chkAutoBk" className="cursor-pointer">
              Ativar Backup Automático Diário no Navegador (LocalStorage & Cache)
            </label>
          </div>

          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>Horário da Execução:</span>
            <input
              type="time"
              value={autoBackupTime}
              onChange={(e) => setAutoBackupTime(e.target.value)}
              className="px-3 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs font-bold text-slate-900 dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* SECTION 3: BACKUP HISTORY TABLE */}
      <div className="space-y-3">
        <h3 className="font-extrabold text-xs uppercase text-slate-400 tracking-wider">
          Histórico de Ficheiros de Backup Gerados:
        </h3>
        <div className="border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 dark:bg-slate-800/80 font-extrabold text-[10px] text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="p-3.5">Data / Hora</th>
                <th className="p-3.5">Nome do Ficheiro</th>
                <th className="p-3.5">Tamanho</th>
                <th className="p-3.5">Autor</th>
                <th className="p-3.5 text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold text-slate-800 dark:text-slate-200">
              {backupList.map(bk => (
                <tr key={bk.id}>
                  <td className="p-3.5 font-mono text-slate-500">{bk.timestamp}</td>
                  <td className="p-3.5 font-mono font-bold text-blue-600 dark:text-blue-400">{bk.filename}</td>
                  <td className="p-3.5 font-mono">{bk.size}</td>
                  <td className="p-3.5 text-slate-500">{bk.author}</td>
                  <td className="p-3.5 text-center">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] font-black uppercase">
                      ● {bk.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 4: EXCEL / CSV DATA IMPORT ENGINE */}
      <div className="p-6 bg-slate-50 dark:bg-slate-800/40 rounded-3xl border border-slate-200 dark:border-slate-700/60 space-y-4">
        <div>
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-500" />
            <span>Motor de Importação de Dados via Ficheiros (Excel / CSV)</span>
          </h3>
          <p className="text-xs font-medium text-slate-400 mt-0.5">
            Importe listas de produtos, tabelas de preços, cadastros de clientes ou funcionários diretamente para o banco de dados.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase block">ENTIDADE A IMPORTAR</label>
            <select
              value={importEntity}
              onChange={(e) => setImportEntity(e.target.value as any)}
              className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-extrabold text-slate-900 dark:text-white outline-none cursor-pointer"
            >
              <option value="PRODUTOS">Produtos & Preços do Stock</option>
              <option value="CLIENTES">Clientes & NIFs</option>
              <option value="FUNCIONARIOS">Funcionários & Vendedores</option>
            </select>
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase block">SELECCIONAR FICHEIRO EXCEL (.xlsx / .csv)</label>
            <label className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center justify-between cursor-pointer hover:border-blue-500 transition-colors">
              <span>{fileSelectedName || 'Clique para escolher ficheiro (.xlsx, .csv)...'}</span>
              <Upload className="w-4 h-4 text-blue-500" />
              <input
                type="file"
                accept=".xlsx,.csv"
                onChange={handleExcelFileSelect}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Validation & Execute Preview */}
        {importedRowsCount !== null && (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-3 animate-in fade-in">
            <div className="flex items-center gap-2.5 text-xs text-emerald-800 dark:text-emerald-300 font-extrabold">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              <span>{importedRowsCount} linhas válidas foram detetadas e mapeadas com sucesso.</span>
            </div>

            <button
              type="button"
              onClick={handleExecuteImportData}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase cursor-pointer shadow-md shrink-0"
            >
              EXECUTAR IMPORTAÇÃO AGORA
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
