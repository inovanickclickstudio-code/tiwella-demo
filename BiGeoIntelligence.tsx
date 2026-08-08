import React from 'react';
import { 
  Globe, 
  MapPin, 
  TrendingUp, 
  ShoppingBag, 
  Building2, 
  PieChart as PieIcon 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';

export interface RegionBIItem {
  province: string;
  salesCount: number;
  totalRevenue: number;
  topProduct: string;
  percentOfTotal: number;
}

export interface MunicipalityBIItem {
  municipality: string;
  province: string;
  salesCount: number;
  totalRevenue: number;
  topProduct: string;
  percentOfTotal: number;
}

interface BiGeoIntelligenceProps {
  regions: RegionBIItem[];
  municipalities?: MunicipalityBIItem[];
  currency: string;
}

export const BiGeoIntelligence: React.FC<BiGeoIntelligenceProps> = ({
  regions,
  municipalities = [],
  currency
}) => {
  const fmt = (val: number) => `${val.toLocaleString('pt-AO')} ${currency}`;

  const topRegion = regions.length > 0 ? regions[0] : { province: 'Luanda', salesCount: 0, totalRevenue: 0, topProduct: 'Nenhum', percentOfTotal: 0 };
  const topMunicipality = municipalities.length > 0 ? municipalities[0] : { municipality: 'Belas', province: 'Luanda', salesCount: 0, totalRevenue: 0, topProduct: 'Nenhum', percentOfTotal: 0 };

  return (
    <div className="space-y-6">
      
      {/* Geo Highlight Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Globe className="w-32 h-32 text-white" />
          </div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-400">
            Região Líder em Vendas (Província)
          </span>
          <div className="mt-3">
            <p className="text-3xl font-black text-white">{topRegion.province}</p>
            <p className="text-xs font-bold text-slate-300 mt-1">
              {fmt(topRegion.totalRevenue)} ({topRegion.percentOfTotal}% do mercado total)
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] font-semibold text-slate-400 flex items-center justify-between">
            <span>Produto Lider: {topRegion.topProduct}</span>
            <span className="text-emerald-400 font-bold">{topRegion.salesCount} Vendas</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
              Cobertura Geográfica
            </span>
            <p className="text-3xl font-black text-slate-900 dark:text-white mt-2">
              {regions.length} Províncias
            </p>
            <p className="text-xs font-semibold text-slate-500 mt-1">
              Pontos de expedição e distribuição com clientes ativos
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" /> Expansão de Mercado Nacional
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
              Potencial Logístico
            </span>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-2">
              Luanda, Benguela & Huambo
            </p>
            <p className="text-xs font-semibold text-slate-500 mt-1">
              Top 3 regiões concentram 85% do faturamento global
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> Alta Densidade Comercial
          </div>
        </div>

      </div>

      {/* Regional Chart & Table Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Regional Bar Chart */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
              <Globe className="w-5 h-5 text-emerald-500" /> Comparativo de Faturamento por Província
            </h3>
            <p className="text-xs font-medium text-slate-400 mt-0.5">
              Receita acumulada por zona territorial em Angola
            </p>
          </div>

          <div className="h-72 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regions} layout="vertical" margin={{ top: 10, right: 20, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `${(v/1000000).toFixed(1)}M`} />
                <YAxis dataKey="province" type="category" stroke="#94a3b8" fontSize={11} tickLine={false} width={80} />
                <Tooltip 
                  formatter={(val: number | string | undefined) => [fmt(Number(val || 0)), 'Faturamento']}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '16px', color: '#fff', border: 'none', padding: '12px' }}
                />
                <Bar dataKey="totalRevenue" fill="#10b981" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Regional Table */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-6 space-y-4 overflow-hidden">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-500" /> Relatório "Regiões que Mais Compram"
            </h3>
            <p className="text-xs font-medium text-slate-400 mt-0.5">
              Identificação dos principais hubs de demanda e preferências por produto
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  <th className="py-2.5 px-3">Província / Região</th>
                  <th className="py-2.5 px-3 text-center">Nº Vendas</th>
                  <th className="py-2.5 px-3 text-right">Receita Total</th>
                  <th className="py-2.5 px-3">Produto Preferencial</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {regions.map((r, idx) => (
                  <tr key={`${r.province}-${idx}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-3 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 font-extrabold text-[10px] flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span>{r.province}</span>
                    </td>

                    <td className="py-3 px-3 text-center font-bold text-slate-700 dark:text-slate-300">
                      {r.salesCount}
                    </td>

                    <td className="py-3 px-3 text-right font-black text-slate-900 dark:text-white">
                      {fmt(r.totalRevenue)}
                    </td>

                    <td className="py-3 px-3 font-semibold text-slate-600 dark:text-slate-400 truncate max-w-[140px]">
                      {r.topProduct}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Municipality Intelligence Section */}
      {municipalities.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
                <Building2 className="w-5 h-5 text-purple-500" /> Vendas Por Município & Produtos Mais Vendidos Por Zona
              </h3>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Município que mais compra e produtos preferenciais em cada zona territorial
              </p>
            </div>

            <div className="bg-purple-50 dark:bg-purple-950/60 px-3 py-1.5 rounded-2xl border border-purple-200/60 dark:border-purple-800 text-right">
              <span className="text-[10px] font-extrabold text-purple-600 dark:text-purple-300 uppercase block">
                Município Líder
              </span>
              <span className="text-xs font-black text-purple-900 dark:text-purple-100">
                {topMunicipality.municipality} ({topMunicipality.province})
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  <th className="py-2.5 px-3">Município / Zona</th>
                  <th className="py-2.5 px-3">Província</th>
                  <th className="py-2.5 px-3 text-center">Nº Vendas</th>
                  <th className="py-2.5 px-3 text-right">Volume de Vendas</th>
                  <th className="py-2.5 px-3 text-right">% do Total</th>
                  <th className="py-2.5 px-3">Produto Mais Vendido na Zona</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {municipalities.map((m, idx) => (
                  <tr key={`${m.municipality}-${idx}`} className="hover:bg-purple-50/40 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-3 font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <span className={`w-5 h-5 rounded-full font-black text-[10px] flex items-center justify-center ${
                        idx === 0 ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}>
                        {idx + 1}
                      </span>
                      <span className="uppercase">{m.municipality}</span>
                    </td>

                    <td className="py-3 px-3 font-semibold text-slate-500 uppercase">
                      {m.province}
                    </td>

                    <td className="py-3 px-3 text-center font-bold text-slate-700 dark:text-slate-300">
                      {m.salesCount}
                    </td>

                    <td className="py-3 px-3 text-right font-black text-blue-600 dark:text-blue-400">
                      {fmt(m.totalRevenue)}
                    </td>

                    <td className="py-3 px-3 text-right font-extrabold text-slate-600 dark:text-slate-300">
                      {m.percentOfTotal}%
                    </td>

                    <td className="py-3 px-3 font-bold text-emerald-600 dark:text-emerald-400">
                      {m.topProduct}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
