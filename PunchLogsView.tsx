import React, { useState } from 'react';
import { 
  FileText, 
  Search, 
  Filter, 
  Download, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Calendar,
  Layers
} from 'lucide-react';
import { useERP } from '../../context/ERPContext';

export const PunchLogsView: React.FC = () => {
  const { biometricPunches, showToast } = useERP();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedMethod, setSelectedMethod] = useState<string>('TODOS');
  const [selectedEventType, setSelectedEventType] = useState<string>('TODOS');

  const filteredPunches = biometricPunches.filter(p => {
    const matchesSearch = p.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.employeeCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.deviceName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMethod = selectedMethod === 'TODOS' || p.method === selectedMethod;
    const matchesEvent = selectedEventType === 'TODOS' || p.eventType === selectedEventType;
    return matchesSearch && matchesMethod && matchesEvent;
  });

  const handleExport = (format: 'PDF' | 'EXCEL' | 'CSV') => {
    showToast(`Relatório de Registos exportado com sucesso no formato ${format}!`);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Filter & Export Toolbar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Pesquisar por nome, código ou terminal..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={selectedMethod}
            onChange={(e) => setSelectedMethod(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white rounded-xl px-3 py-2.5 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="TODOS">Todos os Métodos</option>
            <option value="FACIAL">Reconhecimento Facial</option>
            <option value="FINGERPRINT">Impressão Digital</option>
            <option value="RFID">Cartão RFID / NFC</option>
            <option value="PIN">Código PIN</option>
          </select>

          <select
            value={selectedEventType}
            onChange={(e) => setSelectedEventType(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white rounded-xl px-3 py-2.5 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="TODOS">Todos os Eventos</option>
            <option value="ENTRADA">Entrada</option>
            <option value="ENTRADA_INTERVALO">Início Intervalo</option>
            <option value="SAIDA_INTERVALO">Fim Intervalo</option>
            <option value="SAIDA">Saída</option>
            <option value="HORA_EXTRA">Hora Extra</option>
          </select>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <button
            onClick={() => handleExport('PDF')}
            className="px-3.5 py-2.5 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 font-extrabold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PDF</span>
          </button>
          <button
            onClick={() => handleExport('EXCEL')}
            className="px-3.5 py-2.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 font-extrabold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Excel</span>
          </button>
          <button
            onClick={() => handleExport('CSV')}
            className="px-3.5 py-2.5 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 font-extrabold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
        </div>

      </div>

      {/* Punch Logs Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="p-4">Data & Hora</th>
                <th className="p-4">Colaborador</th>
                <th className="p-4">Evento</th>
                <th className="p-4">Método</th>
                <th className="p-4">Equipamento & Local</th>
                <th className="p-4 text-center">Precisão</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-right">Audit ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs font-semibold text-slate-800 dark:text-slate-200">
              {filteredPunches.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    Nenhum registo de ponto encontrado para os filtros selecionados.
                  </td>
                </tr>
              ) : (
                filteredPunches.map((punch) => {
                  const formattedDate = new Date(punch.timestamp).toLocaleString('pt-PT', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit'
                  });

                  return (
                    <tr key={punch.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                      
                      <td className="p-4 font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        {formattedDate}
                      </td>

                      <td className="p-4 whitespace-nowrap">
                        <div>
                          <p className="font-extrabold text-slate-900 dark:text-white">
                            {punch.employeeName}
                          </p>
                          <p className="text-[10px] font-semibold text-slate-400">
                            {punch.employeeCode} • {punch.department}
                          </p>
                        </div>
                      </td>

                      <td className="p-4 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${
                          punch.eventType === 'ENTRADA' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' :
                          punch.eventType === 'SAIDA' ? 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300' :
                          'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                        }`}>
                          {punch.eventType}
                        </span>
                      </td>

                      <td className="p-4 whitespace-nowrap">
                        <span className="font-bold text-slate-700 dark:text-slate-300">
                          {punch.method}
                        </span>
                      </td>

                      <td className="p-4 whitespace-nowrap">
                        <div>
                          <p className="font-bold text-slate-800 dark:text-slate-200">
                            {punch.deviceName}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {punch.location} ({punch.ipAddress})
                          </p>
                        </div>
                      </td>

                      <td className="p-4 text-center whitespace-nowrap font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {punch.verificationScore}%
                      </td>

                      <td className="p-4 text-center whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          punch.status === 'VALIDO' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400' :
                          punch.status === 'ATRASADO' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400' :
                          'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400'
                        }`}>
                          {punch.status}
                        </span>
                      </td>

                      <td className="p-4 text-right whitespace-nowrap font-mono text-[10px] text-slate-400">
                        {punch.auditTrailId}
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
};
