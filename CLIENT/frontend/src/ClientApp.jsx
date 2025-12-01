import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  History, 
  Settings, 
  Search, 
  Bot, 
  User, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  Menu,
  X,
  Sun,
  Moon,
  LogOut,
  Loader2,
  Lightbulb,
  ThumbsUp,
  ThumbsDown,
  ArrowLeft,
  MessageSquare,
  Send
} from 'lucide-react';

// --- ESTILOS E FONTES ---
const FontStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700&family=Rajdhani:wght@300;400;500;600;700&display=swap');
    
    .font-title { font-family: 'Montserrat', sans-serif; }
    .font-body { font-family: 'Rajdhani', sans-serif; }
    
    .prose ul { list-style-type: disc; padding-left: 20px; margin-bottom: 10px; }
    .prose li { margin-bottom: 5px; }
    .prose strong { color: #a78bfa; font-weight: 600; }
  `}</style>
);

// --- TEMA E CLASSES COMPARTILHADAS ---
const getThemeClasses = (isDark) => ({
  bg: isDark ? 'bg-black' : 'bg-slate-50',
  textPrimary: isDark ? 'text-blue-50' : 'text-slate-800',
  textSecondary: isDark ? 'text-blue-300/60' : 'text-slate-500',
  textAccent: isDark ? 'text-purple-400' : 'text-purple-600',
  cardBg: isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200 shadow-sm',
  inputBg: isDark ? 'bg-zinc-900 border-zinc-800 focus:border-purple-500' : 'bg-slate-100 border-slate-200 focus:border-purple-500',
  hoverBg: isDark ? 'hover:bg-zinc-800' : 'hover:bg-slate-100',
  divider: isDark ? 'border-zinc-800' : 'border-slate-200',
  sidebarBg: isDark ? 'bg-zinc-950 border-zinc-900' : 'bg-white border-slate-200',
  logoBg: isDark ? 'bg-zinc-900/80 border-zinc-700/50' : 'bg-white/80 border-slate-200/50',
});

// --- COMPONENTES UI ---

const StatusBadge = ({ status, isDark }) => {
  const styles = {
    ai_analyzed: isDark ? 'bg-purple-900/40 text-purple-400 border-purple-800' : 'bg-purple-100 text-purple-700 border-purple-200',
    tech_pending: isDark ? 'bg-red-900/40 text-red-400 border-red-800' : 'bg-red-100 text-red-700 border-red-200',
    resolved: isDark ? 'bg-green-900/40 text-green-400 border-green-800' : 'bg-green-100 text-green-700 border-green-200',
  };

  const labels = {
    ai_analyzed: 'Sugestão IA',
    tech_pending: 'Aguardando Técnico',
    resolved: 'Resolvido',
  };

  return (
    <span className={`px-2.5 py-0.5 rounded text-[10px] uppercase tracking-wider font-semibold font-body border ${styles[status] || styles.tech_pending} flex items-center gap-1.5 w-fit`}>
      {status === 'ai_analyzed' && <Bot size={10} />}
      {labels[status] || status}
    </span>
  );
};

const StatCard = ({ title, value, icon: Icon, colorClass, isDark }) => {
  const theme = getThemeClasses(isDark);
  return (
    <div className={`${theme.cardBg} border p-5 rounded-lg transition-all duration-300 group`}>
      <div className="flex justify-between items-start">
        <div>
          <p className={`${theme.textSecondary} text-xs font-medium uppercase tracking-wider font-body mb-1`}>{title}</p>
          <h3 className={`text-3xl font-bold font-title ${theme.textPrimary}`}>{value}</h3>
        </div>
        <div className={`p-2 rounded-md ${isDark ? 'bg-zinc-800' : 'bg-slate-100'}`}>
          <Icon size={20} className={colorClass} />
        </div>
      </div>
    </div>
  );
};

// --- TELAS DO CLIENTE ---

const ClientDashboard = ({ onViewCreate, onViewTicket, isDark }) => {
  const theme = getThemeClasses(isDark);
  
  // Dados Mockados para Exibição
  const recentTickets = [
    { 
        id: 'T-1001', 
        title: 'Erro de conexão VPN', 
        date: 'Hoje, 10:30', 
        status: 'ai_analyzed',
        description: 'Não consigo conectar na VPN de casa, dá erro de certificado.',
        ai_response: 'Para resolver erros de certificado na VPN:\n1. Reinicie o adaptador de rede.\n2. Verifique a validade do seu token.\n3. Atualize o cliente VPN.',
        sources: [{id: 1, solution: 'Atualização do certificado digital via portal.', score: 12}]
    },
    { 
        id: 'T-998', 
        title: 'Solicitação de Mouse', 
        date: 'Ontem', 
        status: 'resolved',
        description: 'Mouse parou de funcionar o scroll.',
        ai_response: 'Chamado encerrado. Equipamento substituído.',
        sources: []
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-6 flex flex-col h-full overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 shrink-0">
        <div>
          <h2 className={`text-2xl font-bold font-title ${theme.textPrimary} tracking-tight`}>MEU PAINEL</h2>
          <p className={`${theme.textSecondary} text-sm font-body tracking-tight`}>Bem-vindo ao suporte inteligente.</p>
        </div>
        <button 
            onClick={onViewCreate}
            className="flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-title text-sm font-bold uppercase tracking-wider shadow-lg shadow-purple-900/20 transition-all hover:scale-105"
        >
            <PlusCircle size={18} /> Novo Chamado
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 shrink-0">
        <StatCard isDark={isDark} title="Chamados Abertos" value="1" icon={AlertCircle} colorClass="text-purple-500" />
        <StatCard isDark={isDark} title="Resolvidos (Mês)" value="4" icon={CheckCircle2} colorClass="text-green-500" />
        <StatCard isDark={isDark} title="Total Histórico" value="12" icon={History} colorClass="text-blue-500" />
      </div>

      <div className={`mt-4 flex-1 min-h-0 ${theme.cardBg} border rounded-lg overflow-hidden flex flex-col`}>
        <div className={`p-4 border-b ${theme.divider} flex justify-between items-center shrink-0`}>
            <h3 className={`font-bold font-title text-sm uppercase tracking-wide ${theme.textPrimary}`}>Histórico Recente</h3>
        </div>
        <div className="divide-y divide-zinc-800 overflow-y-auto">
            {recentTickets.map(ticket => (
                <div 
                    key={ticket.id} 
                    onClick={() => onViewTicket(ticket)}
                    className={`p-4 flex items-center justify-between ${theme.hoverBg} transition-colors group cursor-pointer`}
                >
                    <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${ticket.status === 'ai_analyzed' ? 'bg-purple-500/10 text-purple-400' : 'bg-zinc-800 text-zinc-500'}`}>
                            {ticket.status === 'ai_analyzed' ? <Bot size={20}/> : <CheckCircle2 size={20}/>}
                        </div>
                        <div>
                            <h4 className={`font-semibold font-body ${theme.textPrimary} group-hover:text-purple-400 transition-colors`}>{ticket.title}</h4>
                            <p className={`text-xs ${theme.textSecondary} font-mono`}>{ticket.id} • {ticket.date}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <StatusBadge status={ticket.status} isDark={isDark} />
                        <ChevronRight size={16} className={`${theme.textSecondary} group-hover:translate-x-1 transition-transform`} />
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

const CreateTicket = ({ onBack, onSubmit, isLoading, isDark }) => {
    const theme = getThemeClasses(isDark);
    const [desc, setDesc] = useState('');

    const handleSubmit = () => {
        if(!desc.trim()) return;
        onSubmit(desc);
    };

    return (
        <div className="h-full flex flex-col pt-4 animate-in slide-in-from-right-8 duration-500">
             <div className="flex items-center gap-4 mb-4 shrink-0">
                <button onClick={onBack} className={`${theme.textSecondary} hover:${theme.textPrimary} transition-colors flex items-center gap-1 text-sm font-body font-medium`}>
                    <ArrowLeft size={18} /> Voltar
                </button>
                <div className={`h-4 w-px ${theme.divider} border-l mx-2`}></div>
                <h2 className={`text-xl font-bold font-title ${theme.textPrimary} uppercase`}>Novo Chamado</h2>
            </div>

            {/* CORREÇÃO: Container flexível que não exige scroll na página toda */}
            <div className={`flex-1 flex flex-col gap-4 ${theme.cardBg} border rounded-lg p-6 overflow-hidden`}>
                
                {/* Área do Texto - Cresce para ocupar o espaço (flex-1) */}
                <div className="flex-1 flex flex-col min-h-0">
                    <label className={`block text-xs font-bold uppercase tracking-wider ${theme.textSecondary} mb-2 shrink-0`}>
                        Descreva seu problema
                    </label>
                    <textarea 
                        className={`flex-1 w-full ${theme.inputBg} ${theme.textPrimary} p-4 rounded-lg outline-none font-body text-lg resize-none placeholder:text-zinc-600 transition-all focus:ring-1 focus:ring-purple-500/50`}
                        placeholder="Ex: Não consigo acessar a pasta de rede X, aparece erro de permissão..."
                        value={desc}
                        onChange={(e) => setDesc(e.target.value)}
                        autoFocus
                        disabled={isLoading}
                    />
                    <div className="flex justify-between mt-2 px-1 shrink-0">
                        <span className={`text-xs ${theme.textSecondary}`}>{desc.length} caracteres</span>
                    </div>
                </div>

                {/* Área de Informação - Tamanho Fixo */}
                <div className={`p-4 rounded-lg flex gap-3 shrink-0 ${isDark ? 'bg-purple-900/10 border border-purple-500/20' : 'bg-purple-50 border border-purple-200'}`}>
                    <Bot className={theme.textAccent} size={20} />
                    <p className={`text-sm ${theme.textSecondary} font-body`}>
                        <strong className={theme.textAccent}>OmniDesk IA:</strong> Vou analisar sua descrição em tempo real e buscar soluções na nossa base de conhecimento antes de acionar um técnico.
                    </p>
                </div>

                {/* Botão de Envio - Sempre visível no final */}
                <div className="shrink-0 pt-2 flex justify-end">
                    <button 
                        onClick={handleSubmit}
                        disabled={!desc.trim() || isLoading}
                        className={`w-full md:w-auto py-3 px-8 rounded-lg font-bold font-title uppercase tracking-widest flex items-center justify-center gap-3 transition-all shadow-lg
                            ${!desc.trim() || isLoading 
                                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                                : 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-900/20 hover:scale-[1.02]'}
                        `}
                    >
                        {isLoading ? (
                            <> <Loader2 className="animate-spin" /> Processando... </>
                        ) : (
                            <> <Send size={20} /> Finalizar e Enviar </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

const TicketResult = ({ ticket, onBack, onFeedback, isDark }) => {
    const theme = getThemeClasses(isDark);

    if (!ticket) return null;

    return (
        <div className="h-full flex flex-col pt-4 animate-in fade-in duration-500">
             <div className="flex items-center gap-4 mb-6 shrink-0">
                <button onClick={onBack} className={`${theme.textSecondary} hover:${theme.textPrimary} transition-colors flex items-center gap-1 text-sm font-body font-medium`}>
                    <ArrowLeft size={18} /> Início
                </button>
                <div className={`h-4 w-px ${theme.divider} border-l mx-2`}></div>
                <h2 className={`text-xl font-bold font-title ${theme.textPrimary} uppercase`}>
                    {ticket.id === 'NEW' ? 'Diagnóstico IA' : `Detalhes ${ticket.id}`}
                </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0 pb-6 overflow-hidden">
                {/* Detalhes do Problema (Esq) */}
                <div className={`${theme.cardBg} border rounded-lg p-6 h-fit space-y-6 shrink-0 lg:overflow-y-auto max-h-full`}>
                    <div>
                        <h3 className={`text-[10px] uppercase tracking-wider ${theme.textSecondary} font-title font-bold mb-4`}>Relato do Problema</h3>
                        <div className={`p-4 rounded-lg ${isDark ? 'bg-black/20' : 'bg-slate-50'} border ${theme.divider}`}>
                            <p className={`text-sm font-body ${theme.textPrimary} italic leading-relaxed`}>"{ticket.description}"</p>
                        </div>
                    </div>
                    
                    <div className={`pt-4 border-t ${theme.divider}`}>
                         <h3 className={`text-[10px] uppercase tracking-wider ${theme.textSecondary} font-title font-bold mb-4`}>Status Atual</h3>
                         <StatusBadge status={ticket.status} isDark={isDark} />
                    </div>
                    
                    <div className={`pt-4 border-t ${theme.divider}`}>
                         <h3 className={`text-[10px] uppercase tracking-wider ${theme.textSecondary} font-title font-bold mb-4`}>Dados</h3>
                         <p className={`text-xs ${theme.textSecondary} mb-1`}>Data: {ticket.date || 'Hoje'}</p>
                         <p className={`text-xs ${theme.textSecondary}`}>ID: {ticket.id}</p>
                    </div>
                </div>

                {/* Resposta IA (Dir) - Com Scroll interno */}
                <div className={`lg:col-span-2 space-y-6 flex flex-col h-full overflow-y-auto pr-2 pb-2`}>
                    <div className={`${theme.cardBg} border rounded-lg p-6 shadow-sm shrink-0`}>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-8 h-8 rounded bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-900/40">
                                <Bot size={18} className="text-white" />
                            </div>
                            <h3 className={`text-lg font-bold font-title ${theme.textPrimary}`}>
                                {ticket.status === 'resolved' ? 'Solução Aplicada' : 'Solução Sugerida'}
                            </h3>
                        </div>
                        
                        <div className={`prose font-body leading-relaxed ${theme.textPrimary}`}>
                             {/* Renderiza quebras de linha básicas */}
                            {ticket.ai_response ? ticket.ai_response.split('\n').map((line, i) => (
                                <p key={i} className="mb-2">{line}</p>
                            )) : (
                                <p className="italic text-slate-500">Aguardando análise técnica...</p>
                            )}
                        </div>
                    </div>

                    {/* Fontes / Similaridade */}
                    {ticket.sources && ticket.sources.length > 0 && (
                        <div className={`rounded-lg border overflow-hidden shrink-0 ${isDark ? 'bg-purple-900/5 border-purple-500/20' : 'bg-purple-50 border-purple-200'}`}>
                            <div className={`p-3 border-b flex items-center gap-2 ${isDark ? 'bg-purple-900/20 border-purple-500/20' : 'bg-purple-100/50 border-purple-200'}`}>
                                <Lightbulb size={16} className="text-purple-500"/>
                                <span className="text-xs font-bold text-purple-500 uppercase tracking-wider">Baseado em casos similares</span>
                            </div>
                            <div className="p-4 space-y-3">
                                {ticket.sources.map((source, idx) => (
                                    <div key={idx} className={`flex gap-4 p-3 rounded-lg border transition-all ${isDark ? 'hover:bg-purple-500/10 border-transparent hover:border-purple-500/30' : 'bg-white border-purple-100 hover:border-purple-300'}`}>
                                        <div className="flex flex-col items-center gap-1">
                                            <span className="font-mono text-xs font-bold text-purple-400">#{idx+1}</span>
                                            <div className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${isDark ? 'bg-zinc-800 text-zinc-400' : 'bg-slate-100 text-slate-500'}`}>
                                                {Math.round(source.score || 0)} pts
                                            </div>
                                        </div>
                                        <div className="flex-1">
                                            <p className={`text-xs font-bold ${theme.textPrimary} mb-1`}>Solução Aplicada:</p>
                                            <p className={`text-xs ${theme.textSecondary} font-body italic line-clamp-2`}>"{source.solution}"</p>
                                        </div>
                                        <button 
                                            onClick={() => onFeedback(source.id)}
                                            className="self-center p-2 text-slate-400 hover:text-purple-500 transition-colors"
                                            title="Isso foi útil"
                                        >
                                            <ThumbsUp size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Ações Finais */}
                    {ticket.status !== 'resolved' && (
                        <div className="flex justify-center gap-4 pt-4 shrink-0 pb-4">
                            <button 
                                 onClick={onBack}
                                 className={`flex items-center gap-2 px-6 py-3 rounded-lg border transition-all ${isDark ? 'bg-zinc-800 border-zinc-700 hover:bg-green-900/20 hover:border-green-500/50 hover:text-green-400 text-zinc-300' : 'bg-white border-slate-300 hover:bg-green-50 hover:text-green-600 hover:border-green-300 text-slate-600'}`}
                            >
                                <ThumbsUp size={18} /> Resolvido
                            </button>
                            <button 
                                 className={`flex items-center gap-2 px-6 py-3 rounded-lg border transition-all ${isDark ? 'bg-zinc-800 border-zinc-700 hover:bg-red-900/20 hover:border-red-500/50 hover:text-red-400 text-zinc-300' : 'bg-white border-slate-300 hover:bg-red-50 hover:text-red-600 hover:border-red-300 text-slate-600'}`}
                            >
                                <ThumbsDown size={18} /> Chamar Técnico
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- APP PRINCIPAL ---

export default function ClientApp() {
    const [currentView, setCurrentView] = useState('dashboard');
    const [currentTicket, setCurrentTicket] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    
    // Estados Globais de Layout
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(true);

    const theme = getThemeClasses(isDarkMode);

    const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);

    const handleCreateTicket = async (desc) => {
        setIsLoading(true);
        try {
            // Conexão com o server.py
            const response = await fetch('http://localhost:5000/api/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ description: desc })
            });
            const data = await response.json();
            
            setCurrentTicket({ 
                id: 'NEW', 
                description: desc, 
                status: 'ai_analyzed',
                ai_response: data.ai_response,
                sources: data.sources,
                date: 'Agora'
            });
            setCurrentView('result');
        } catch (error) {
            console.error(error);
            alert("Erro ao conectar com a IA. Verifique se o server.py está rodando.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleViewTicket = (ticket) => {
        // Função para abrir detalhes de um chamado existente
        setCurrentTicket(ticket);
        setCurrentView('result');
    };

    const handleFeedback = async (sourceId) => {
        try {
            await fetch('http://localhost:5000/api/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ solution_id: sourceId })
            });
            alert("Feedback enviado!");
        } catch(e) { console.error(e); }
    };

    const NavItem = ({ id, icon: Icon, label, onClick }) => (
        <button 
          onClick={onClick}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-md transition-all duration-200 group text-sm font-body font-medium tracking-tight ${
            currentView === id
              ? `${isDarkMode ? 'bg-purple-900/20 text-purple-400' : 'bg-purple-50 text-purple-700'}` 
              : `${theme.textSecondary} hover:${theme.hoverBg} hover:${theme.textPrimary}`
          }`}
        >
          <Icon size={18} />
          <span className="font-medium">{label}</span>
        </button>
    );

    return (
        <div className={`flex h-screen font-sans selection:bg-purple-500/30 selection:text-purple-200 overflow-hidden transition-colors duration-500 ${theme.bg}`}>
          <FontStyles />
          
          {/* HEADER LOGO CENTRALIZADO */}
          <div className="absolute top-0 left-0 w-full flex justify-center p-4 z-20 pointer-events-none">
            <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full backdrop-blur-md border shadow-lg pointer-events-auto ${theme.logoBg}`}>
               <Bot size={18} className={theme.textAccent} />
               <span className={`font-title font-bold text-sm tracking-widest ${theme.textPrimary}`}>OMNIDESK<span className={theme.textAccent}>.CLIENT</span></span>
            </div>
          </div>

          {/* Botão Menu (Mobile/Desktop) */}
          <div className={`fixed top-0 left-0 p-4 z-50 flex items-center gap-4 ${isSidebarOpen ? 'ml-64' : 'ml-0'} transition-all duration-300`}>
            <button 
              onClick={toggleSidebar}
              className={`p-2 rounded-md ${isDarkMode ? 'bg-black text-white hover:bg-zinc-800' : 'bg-white text-slate-800 hover:bg-slate-100 shadow-sm'} border ${theme.divider} transition-colors`}
            >
              <Menu size={20} />
            </button>
          </div>

          {/* Overlay (Mobile) */}
          {isSidebarOpen && (
            <div 
              className="fixed inset-0 bg-black/50 z-30 backdrop-blur-sm lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}

          {/* Sidebar Drawer */}
          <aside 
            className={`fixed top-0 left-0 h-full w-64 ${theme.sidebarBg} border-r z-40 transform transition-transform duration-300 ease-in-out flex flex-col ${
              isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            <div className="p-6 border-b border-dashed border-opacity-20 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded flex items-center justify-center ${isDarkMode ? 'bg-purple-500 text-black' : 'bg-purple-600 text-white'}`}>
                  <Bot size={18} />
                </div>
                <h1 className={`font-title font-bold text-base leading-tight ${theme.textPrimary}`}>OmniDesk</h1>
              </div>
              <button onClick={toggleSidebar} className={`lg:hidden ${theme.textSecondary}`}>
                <X size={20}/>
              </button>
            </div>

            <nav className="flex-1 p-4 space-y-1">
              <NavItem id="dashboard" icon={LayoutDashboard} label="Meu Painel" onClick={() => { setCurrentView('dashboard'); setSidebarOpen(false); }} />
              
              <div className={`pt-8 pb-2 px-4 text-[10px] font-bold uppercase tracking-widest font-title ${theme.textSecondary}`}>Ajuda</div>
              <button className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-body font-medium tracking-tight ${theme.textSecondary} hover:${theme.hoverBg} hover:${theme.textPrimary} transition-colors`}>
                <MessageSquare size={18} />
                <span className="font-medium">FAQ / Ajuda</span>
              </button>
            </nav>

            {/* Theme Switcher & User Profile */}
            <div className={`p-4 border-t border-dashed border-opacity-20 space-y-4`}>
              <button 
                onClick={() => setIsDarkMode(!isDarkMode)}
                className={`w-full flex items-center justify-between p-3 rounded-md border ${theme.divider} ${theme.hoverBg} transition-colors group`}
              >
                 <span className={`text-xs font-medium font-body tracking-tight ${theme.textSecondary} group-hover:${theme.textPrimary} flex items-center gap-2`}>
                    {isDarkMode ? <Moon size={14}/> : <Sun size={14}/>}
                    {isDarkMode ? 'Modo Escuro' : 'Modo Claro'}
                 </span>
                 <div className={`w-8 h-4 rounded-full relative transition-colors ${isDarkMode ? 'bg-purple-900' : 'bg-slate-300'}`}>
                    <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all ${isDarkMode ? 'left-4.5' : 'left-0.5'}`} style={{ left: isDarkMode ? '18px' : '2px' }}></div>
                 </div>
              </button>

              <div className={`flex items-center gap-3 pt-2`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold font-title ${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-slate-200 text-slate-600'}`}>US</div>
                <div className="overflow-hidden">
                  <p className={`text-xs font-bold font-title ${theme.textPrimary} truncate`}>Você</p>
                  <p className={`text-[10px] font-body ${theme.textSecondary} truncate`}>Online</p>
                </div>
                <LogOut size={14} className={`ml-auto ${theme.textSecondary} cursor-pointer hover:text-red-400`} />
              </div>
            </div>
          </aside>

          {/* Main Content Area */}
          <main className={`flex-1 overflow-auto relative transition-all duration-300 p-8 pt-20 h-full`}>
            <div className="max-w-4xl mx-auto h-full flex flex-col">
              {currentView === 'dashboard' && <ClientDashboard onViewCreate={() => setCurrentView('create')} onViewTicket={handleViewTicket} isDark={isDarkMode} />}
              {currentView === 'create' && <CreateTicket onBack={() => setCurrentView('dashboard')} onSubmit={handleCreateTicket} isLoading={isLoading} isDark={isDarkMode} />}
              {currentView === 'result' && <TicketResult ticket={currentTicket} onBack={() => setCurrentView('dashboard')} onFeedback={handleFeedback} isDark={isDarkMode} />}
            </div>
          </main>
        </div>
    );
}