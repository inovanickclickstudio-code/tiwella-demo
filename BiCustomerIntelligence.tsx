import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Crown, 
  Repeat, 
  Sparkles, 
  Phone, 
  Mail, 
  MapPin, 
  CreditCard,
  Building2,
  Calendar
} from 'lucide-react';

export interface CustomerBIItem {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  region?: string;
  nif?: string;
  type: 'NORMAL' | 'VIP' | 'EMPRESA';
  purchasesCount: number;
  totalSpent: number;
  averageTicket: number;
  currentDebt: number;
  isVIP: boolean;
  isFrequent: boolean;
  isNew: boolean;
  createdAt: string;
}

interface BiCustomerIntelligenceProps {
  customers: CustomerBIItem[];
  currency: string;
}

export const BiCustomerIntelligence: React.FC<BiCustomerIntelligenceProps> = ({
  customers,
  currency
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('TODOS');
  const [classificationFilter, setClassificationFilter] = useState<'TODOS' | 'VIP' | 'FREQUENTE' | 'NOVO'>('TODOS');

  const fmt = (val: number) => `${val.toLocaleString('pt-AO')} ${currency}`;

  // Filter logic
  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (c.phone && c.phone.includes(searchTerm)) ||
                          (c.nif && c.nif.includes(searchTerm)) ||
                          (c.region && c.region.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesType = selectedType === 'TODOS' || c.type === selectedType;

    let matchesClassification = true;
    if (classificationFilter === 'VIP') matchesClassification = c.isVIP;
    if (classificationFilter === 'FREQUENTE') matchesClassification = c.isFrequent;
    if (classificationFilter === 'NOVO') matchesClassification = c.isNew;

    return matchesSearch && matchesType && matchesClassification;
  });

  const vipCount = customers.filter(c => c.isVIP).length;
  const frequentCount = customers.filter(c => c.isFrequent).length;
  const newCount = customers.filter(c => c.isNew).length;
  const totalCustomerVolume = customers.reduce((acc, c) => acc + c.totalSpent, 0);

  return (
    <div className="space-y-6">
      
      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Crown className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-extrabold uppercase text-slate-400 block truncate">Clientes VIP</span>
            <p className="text-xl font-black text-slate-900 dark:text-white truncate">{vipCount} Clientes</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Repeat className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-extrabold uppercase text-slate-400 block truncate">Clientes Frequentes</span>
            <p className="text-xl font-black text-slate-900 dark:text-white truncate">{frequentCount} Clientes</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-extrabold uppercase text-slate-400 block truncate">Novos Registados</span>
            <p className="text-xl font-black text-slate-900 dark:text-white truncate">+{newCount} Novos</p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CreditCard className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-extrabold uppercase text-slate-400 block truncate">Volume Total Compras</span>
            <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 truncate">{fmt(totalCustomerVolume)}</p>
          </div>
        </div>

      </div>

      {/* Main Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        
        {/* Controls */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-500" /> Ranking Inteligente de Clientes & Comportamento de Compra
            </h3>
            <p className="text-xs font-medium text-slate-400 mt-0.5">
              Classificação automática por recorrência, ticket médio acumulado e preferências regionais
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            
            {/* Search */}
            <div className="relative min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Pesquisar cliente, NIF ou telefone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white"
              />
            </div>

            {/* Type Select */}
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-2 text-xs font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              <option value="TODOS">Todos os Tipos</option>
              <option value="VIP">VIP</option>
              <option value="EMPRESA">Empresa</option>
              <option value="NORMAL">Normal</option>
            </select>

            {/* Classification Buttons */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                onClick={() => setClassificationFilter('TODOS')}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-colors ${
                  classificationFilter === 'TODOS' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500'
                }`}
              >
                Todos
              </button>
              <button
                onClick={() => setClassificationFilter('VIP')}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-colors ${
                  classificationFilter === 'VIP' ? 'bg-amber-500 text-white shadow-xs' : 'text-slate-500'
                }`}
              >
                👑 VIP
              </button>
              <button
                onClick={() => setClassificationFilter('FREQUENTE')}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-colors ${
                  classificationFilter === 'FREQUENTE' ? 'bg-blue-500 text-white shadow-xs' : 'text-slate-500'
                }`}
              >
                🔄 Frequentes
              </button>
            </div>

          </div>
        </div>

        {/* Customer Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-6">Cliente / NIF</th>
                <th className="py-3.5 px-4">Contacto / Região</th>
                <th className="py-3.5 px-4 text-center">Nº Compras</th>
                <th className="py-3.5 px-4 text-right">Total Gasto</th>
                <th className="py-3.5 px-4 text-right">Ticket Médio</th>
                <th className="py-3.5 px-4 text-right">Dívida Atual</th>
                <th className="py-3.5 px-6 text-center">Classificação BI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 font-medium">
                    Nenhum cliente encontrado com os filtros selecionados.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c, idx) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    
                    <td className="py-4 px-6 font-bold text-slate-900 dark:text-white">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-xl font-black text-xs flex items-center justify-center shrink-0 ${
                          idx === 0 ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-300' :
                          idx === 1 ? 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300' :
                          idx === 2 ? 'bg-amber-900/20 text-amber-800 dark:text-amber-400 border border-amber-800/30' :
                          'bg-slate-100 dark:bg-slate-800 text-slate-500'
                        }`}>
                          {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <span>{c.name}</span>
                          </p>
                          <span className="text-[10px] font-semibold text-slate-400">
                            NIF: {c.nif || '999999999'}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 font-semibold text-slate-600 dark:text-slate-300">
                      <div className="space-y-0.5 text-xs">
                        {c.phone && (
                          <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-bold">
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{c.phone}</span>
                          </div>
                        )}
                        {c.region && (
                          <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            <span>{c.region}</span>
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="py-4 px-4 text-center font-black text-slate-900 dark:text-white">
                      <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 font-black text-xs">
                        {c.purchasesCount}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-right font-black text-slate-900 dark:text-white text-sm">
                      {fmt(c.totalSpent)}
                    </td>

                    <td className="py-4 px-4 text-right font-bold text-blue-600 dark:text-blue-400">
                      {fmt(c.averageTicket)}
                    </td>

                    <td className="py-4 px-4 text-right">
                      {c.currentDebt > 0 ? (
                        <span className="font-black text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 px-2.5 py-1 rounded-lg">
                          {fmt(c.currentDebt)}
                        </span>
                      ) : (
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          Regular
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center gap-1">
                        {c.isVIP && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-[10px] font-black">
                            <Crown className="w-3 h-3 text-amber-500" /> Cliente VIP
                          </span>
                        )}
                        {c.isFrequent && !c.isVIP && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-[10px] font-black">
                            <Repeat className="w-3 h-3 text-blue-500" /> Frequente
                          </span>
                        )}
                        {c.isNew && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-[10px] font-black">
                            <Sparkles className="w-3 h-3 text-indigo-500" /> Novo
                          </span>
                        )}
                        {!c.isVIP && !c.isFrequent && !c.isNew && (
                          <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-bold">
                            Normal
                          </span>
                        )}
                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
};
