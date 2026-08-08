import React, { useState } from 'react';
import { Sparkles, Bot, ArrowRight, Lightbulb, RefreshCw, Send, CheckCircle } from 'lucide-react';
import { DashboardData } from './types';

interface Props {
  data: DashboardData;
}

export const AIInsightsPanel: React.FC<Props> = ({ data }) => {
  const [promptInput, setPromptInput] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAskAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim()) return;

    setIsLoading(true);
    setAiResponse(null);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptInput,
          context: {
            totalSales: data.revenue,
            treasuryBalance: data.treasuryBalance,
            netProfit: data.netProfit,
            topSeller: data.sellerRanking[0]?.name || 'João Manuel Batista'
          }
        })
      });

      const json = await res.json();
      setAiResponse(json.response || 'Insights gerados com sucesso.');
    } catch (err) {
      setAiResponse('Não foi possível se comunicar com o modelo Gemini no momento.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner for TIWELLA AI */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 lg:p-8 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-blue-500/20">
        <div className="space-y-2 max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-[10px] font-black tracking-widest uppercase border border-blue-400/30">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            MOTOR ANALÍTICO PREDITIVO TIWELLA AI
          </div>
          <h2 className="text-2xl lg:text-3xl font-black tracking-tight">
            Insights Executivos & Recomendações em Tempo Real
          </h2>
          <p className="text-slate-300 text-xs font-medium leading-relaxed">
            Algoritmos de inteligência artificial analisam continuamente o fluxo de vendas, saúde do estoque, margens operacionais e retenção de clientes.
          </p>
        </div>

        <div className="w-16 h-16 rounded-3xl bg-blue-600/30 border border-blue-400/30 flex items-center justify-center text-amber-300 font-black shrink-0 relative z-10 shadow-inner">
          <Bot className="w-8 h-8" />
        </div>
      </div>

      {/* Grid of Automatic AI Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {data.aiInsights.map((insight) => (
          <div 
            key={insight.id}
            className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4 hover:border-blue-500/40 transition-all"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className={`px-2.5 py-1 rounded-xl font-black text-[10px] uppercase tracking-wider ${
                  insight.type === 'COMERCIAL' ? 'bg-blue-500/10 text-blue-600' :
                  insight.type === 'STOCK' ? 'bg-amber-500/10 text-amber-600' : 'bg-emerald-500/10 text-emerald-600'
                }`}>
                  {insight.type}
                </span>
                <Lightbulb className="w-4 h-4 text-amber-500" />
              </div>

              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                {insight.title}
              </h3>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300">
                <p className="font-bold text-slate-700 dark:text-slate-200 mb-1">Diagnóstico:</p>
                {insight.analysis}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1">
              <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest block">
                RECOMENDAÇÃO ACIONÁVEL
              </span>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                {insight.recommendation}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive AI Chat Prompt Box */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-base text-slate-900 dark:text-white uppercase tracking-tight">
              Fazer Pergunta Analítica ao TIWELLA AI
            </h3>
            <p className="text-xs text-slate-400">Exemplo: "Qual produto devo comprar em maior quantidade no próximo mês?"</p>
          </div>
        </div>

        <form onSubmit={handleAskAI} className="flex gap-2">
          <input
            type="text"
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder="Digite a sua pergunta estratégica sobre o negócio..."
            className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-800 border rounded-2xl text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl flex items-center gap-2 cursor-pointer shadow-md shadow-blue-500/20"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Analisando...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Analisar</span>
              </>
            )}
          </button>
        </form>

        {aiResponse && (
          <div className="p-5 bg-slate-900 text-white rounded-2xl space-y-2 animate-in fade-in duration-200">
            <div className="flex items-center gap-2 text-amber-300 font-extrabold text-xs uppercase tracking-wider">
              <Sparkles className="w-4 h-4" /> Resposta da Inteligência Analítica TIWELLA
            </div>
            <p className="text-xs font-medium leading-relaxed whitespace-pre-wrap text-slate-200">
              {aiResponse}
            </p>
          </div>
        )}
      </div>

    </div>
  );
};
