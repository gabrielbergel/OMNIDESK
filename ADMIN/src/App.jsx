import React, { useState, useMemo, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Ticket, 
  Settings, 
  Search, 
  Bot, 
  User, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  MessageSquare,
  Activity,
  Cpu,
  Send,
  MoreVertical,
  Menu,
  X,
  Sun,
  Moon,
  LogOut,
  ArrowRight,
  Check,
  UserPlus,
  Play,
  Briefcase,
  Lightbulb,
  Clock
} from 'lucide-react';

// --- INJEÇÃO DE FONTES (Google Fonts) ---
const FontStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700&family=Rajdhani:wght@300;400;500;600;700&display=swap');
    
    .font-title { font-family: 'Montserrat', sans-serif; }
    .font-body { font-family: 'Rajdhani', sans-serif; }
  `}</style>
);

// --- DADOS MOCKADOS ATUALIZADOS ---
const INITIAL_TICKETS = [
  { 
    id: 'T-1001', 
    title: 'Erro ao conectar na VPN', 
    user: 'Carlos Silva', 
    status: 'ai_analyzed', 
    priority: 'high', 
    date: '2023-10-25', 
    description: 'Não consigo acessar a rede interna de casa. O erro diz "Handshake failed".',
    timeline: [
      { type: 'open', author: 'Carlos Silva', text: 'Chamado aberto com descrição do problema.', time: '10:30', status: 'open' },
      { 
        type: 'ai', 
        author: 'OmniDesk IA', 
        text: 'Análise preliminar concluída. Baseado no erro "Handshake failed", aqui estão as prováveis soluções:', 
        time: '10:30', 
        status: 'ai_analyzed',
        solutions: [
            'Reiniciar o adaptador de rede e tentar reconectar.',
            'Verificar se o certificado digital está expirado.',
            'Limpar o cache DNS (ipconfig /flushdns).',
            'Atualizar o cliente VPN para a versão 5.2.',
            'Verificar bloqueio de firewall na rede doméstica.'
        ]
      }
    ]
  },
  { 
    id: 'T-1002', 
    title: 'Solicitação de novo monitor', 
    user: 'Ana Souza', 
    status: 'tech_pending', 
    priority: 'low', 
    date: '2023-10-24', 
    description: 'Preciso de um monitor secundário para programar.',
    timeline: [
        { type: 'open', author: 'Ana Souza', text: 'Chamado aberto.', time: '09:15', status: 'open' },
        { 
            type: 'ai', 
            author: 'OmniDesk IA', 
            text: 'Solicitação de Hardware identificada. Sugestões de procedimento:', 
            time: '09:15', 
            status: 'ai_analyzed',
            solutions: [
                'Verificar política de home office para periféricos.',
                'Preencher formulário de requisição de ativos (Form A-12).',
                'Verificar disponibilidade no estoque (Almoxarifado TI).',
                'Solicitar aprovação do gestor imediato.',
                'Agendar retirada presencial.'
            ]
        },
        { type: 'user_action', author: 'Ana Souza', text: 'Nenhuma das soluções automáticas resolveu. Preciso de aprovação especial.', time: '09:20', status: 'tech_pending' }
    ]
  },
  { 
    id: 'T-1003', 
    title: 'Lentidão no sistema de vendas', 
    user: 'Fernanda Lima', 
    status: 'tech_analyzing', 
    priority: 'critical', 
    date: '2023-10-23', 
    description: 'Sistema travando muito ao fechar pedidos.',
    timeline: [
        { type: 'open', author: 'Fernanda Lima', text: 'Chamado aberto.', time: '14:20', status: 'open' },
        { type: 'tech_assign', author: 'Roberto (Técnico)', text: 'Chamado atribuído.', time: '14:30', status: 'tech_assigned' },
        { type: 'tech_work', author: 'Roberto (Técnico)', text: 'Iniciando análise dos logs do servidor.', time: '14:35', status: 'tech_analyzing' }
    ]
  },
  { 
    id: 'T-1004', 
    title: 'Reset de senha SAP', 
    user: 'Roberto Dias', 
    status: 'ai_resolved', 
    priority: 'medium', 
    date: '2023-10-24', 
    description: 'Esqueci minha senha do SAP.', 
    timeline: [
      { type: 'open', author: 'Roberto Dias', text: 'Chamado aberto.', time: '11:00', status: 'open' },
      { 
        type: 'ai', 
        author: 'OmniDesk IA', 
        text: 'Problema de acesso identificado. Sugestões de recuperação:', 
        time: '11:01', 
        status: 'ai_analyzed',
        solutions: [
            'Utilizar o portal de autoatendimento para reset.',
            'Verificar se a conta está bloqueada no AD.',
            'Limpar cookies do navegador.',
            'Tentar acesso via aba anônima.',
            'Aguardar 15 minutos para desbloqueio automático.'
        ]
      },
      { type: 'user_close', author: 'Roberto Dias', text: 'Problema resolvido com a sugestão #1.', time: '11:05', status: 'ai_resolved' }
    ] 
  },
  { 
    id: 'T-1005', 
    title: 'Instalação do VS Code', 
    user: 'Dev Junior', 
    status: 'tech_resolved', 
    priority: 'low', 
    date: '2023-10-25', 
    description: 'Preciso do software instalado.', 
    timeline: [
      { type: 'close', author: 'Admin', text: 'Instalação realizada remotamente.', time: '16:00', status: 'tech_resolved' }
    ] 
  },
];

// --- TEMAS & ESTILOS GERAIS ---
const getThemeClasses = (isDark) => ({
  bg: isDark ? 'bg-black' : 'bg-slate-50',
  textPrimary: isDark ? 'text-blue-50' : 'text-slate-800',
  textSecondary: isDark ? 'text-blue-300/60' : 'text-slate-500',
  textAccent: isDark ? 'text-cyan-400' : 'text-blue-600',
  cardBg: isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200 shadow-sm',
  inputBg: isDark ? 'bg-zinc-900 border-zinc-800 focus:border-cyan-500' : 'bg-slate-100 border-slate-200 focus:border-blue-500',
  hoverBg: isDark ? 'hover:bg-zinc-800' : 'hover:bg-slate-100',
  divider: isDark ? 'border-zinc-800' : 'border-slate-200',
  sidebarBg: isDark ? 'bg-zinc-950 border-zinc-900' : 'bg-white border-slate-200',
  logoBg: isDark ? 'bg-zinc-900/80 border-zinc-700/50' : 'bg-white/80 border-slate-200/50',
  colHeaderBg: isDark ? 'bg-zinc-950' : 'bg-slate-100',
});

// --- COMPONENTES UI ---

const StatusBadge = ({ status, isDark }) => {
  const styles = {
    open: isDark ? 'bg-zinc-800 text-zinc-300 border-zinc-700' : 'bg-slate-200 text-slate-700 border-slate-300',
    ai_analyzed: isDark ? 'bg-purple-900/40 text-purple-400 border-purple-800' : 'bg-purple-100 text-purple-700 border-purple-200',
    tech_pending: isDark ? 'bg-red-900/40 text-red-400 border-red-800' : 'bg-red-100 text-red-700 border-red-200',
    ai_resolved: isDark ? 'bg-zinc-700/40 text-zinc-400 border-zinc-600' : 'bg-zinc-200 text-zinc-600 border-zinc-300',
    tech_assigned: isDark ? 'bg-yellow-900/40 text-yellow-400 border-yellow-800' : 'bg-yellow-100 text-yellow-700 border-yellow-200',
    tech_analyzing: isDark ? 'bg-green-900/40 text-green-400 border-green-800' : 'bg-green-100 text-green-700 border-green-200',
    tech_resolved: isDark ? 'bg-zinc-700/40 text-zinc-400 border-zinc-600' : 'bg-zinc-200 text-zinc-600 border-zinc-300',
  };

  const labels = {
    open: 'Aberto',
    ai_analyzed: 'Analisada por IA',
    tech_pending: 'Técnico Pendente',
    ai_resolved: 'Finalizado por IA',
    tech_assigned: 'Atribuída por Técnico',
    tech_analyzing: 'Técnico Analisando',
    tech_resolved: 'Finalizado por Técnico',
  };

  return (
    <span className={`px-2.5 py-0.5 rounded text-[10px] uppercase tracking-wider font-semibold font-body border ${styles[status] || styles.open} flex items-center gap-1.5 w-fit`}>
      {(status === 'ai_analyzed' || status === 'ai_resolved') && <Bot size={10} />}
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

// --- TELAS ---

const Dashboard = ({ tickets, isDark }) => {
  const theme = getThemeClasses(isDark);
  
  const stats = useMemo(() => {
    return {
      total: tickets.length,
      aiActive: tickets.filter(t => t.status === 'ai_analyzed').length,
      techActive: tickets.filter(t => ['tech_assigned', 'tech_analyzing'].includes(t.status)).length,
      resolved: tickets.filter(t => ['ai_resolved', 'tech_resolved'].includes(t.status)).length,
      pending: tickets.filter(t => t.status === 'tech_pending').length,
    };
  }, [tickets]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-6">
      <div>
        <h2 className={`text-2xl font-bold font-title ${theme.textPrimary} tracking-tight`}>DASHBOARD</h2>
        <p className={`${theme.textSecondary} text-sm font-body tracking-tight`}>Visão geral do sistema de atendimento inteligente.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard isDark={isDark} title="Análise IA" value={stats.aiActive} icon={Cpu} colorClass="text-purple-500" />
        <StatCard isDark={isDark} title="Com Técnico" value={stats.techActive} icon={User} colorClass="text-green-500" />
        <StatCard isDark={isDark} title="Resolvidos" value={stats.resolved} icon={CheckCircle2} colorClass="text-zinc-500" />
        <StatCard isDark={isDark} title="Pendente Técnico" value={stats.pending} icon={AlertCircle} colorClass="text-red-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
        <div className={`lg:col-span-2 ${theme.cardBg} border rounded-lg p-6`}>
          <h3 className={`text-sm font-bold uppercase tracking-wider font-title ${theme.textPrimary} mb-6 flex items-center gap-2`}>
            <Activity size={16} className={theme.textAccent}/> Atividade Recente
          </h3>
          <div className="space-y-2">
            {tickets.slice(0, 4).map(ticket => (
              <div key={ticket.id} className={`flex items-center justify-between p-3 rounded-md transition-colors border-b ${theme.divider} last:border-0 ${theme.hoverBg}`}>
                <div className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded flex items-center justify-center ${isDark ? 'bg-zinc-800 text-zinc-400' : 'bg-slate-200 text-slate-600'}`}>
                    {ticket.status.includes('ai') ? <Bot size={16} /> : <User size={16} />}
                  </div>
                  <div>
                    <p className={`text-sm font-semibold font-body tracking-tight ${theme.textPrimary}`}>{ticket.title}</p>
                    <p className={`text-xs ${theme.textSecondary} font-body`}>{ticket.user} • {ticket.id}</p>
                  </div>
                </div>
                <StatusBadge status={ticket.status} isDark={isDark} />
              </div>
            ))}
          </div>
        </div>

        <div className={`${theme.cardBg} border rounded-lg p-6 flex flex-col items-center justify-center text-center relative overflow-hidden`}>
            <div className={`absolute top-0 right-0 w-64 h-64 ${isDark ? 'bg-purple-500/5' : 'bg-purple-500/5'} rounded-full blur-3xl pointer-events-none`}></div>
            <Bot size={40} className={`mb-4 text-purple-500`} />
            <h3 className={`${theme.textPrimary} font-bold font-title text-lg`}>IA Autônoma</h3>
            <div className={`text-6xl font-light font-body ${theme.textPrimary} my-4 tracking-tighter`}>85%</div>
            <p className={`text-xs ${theme.textSecondary} font-body max-w-[200px]`}>dos chamados atendidos inicialmente pela IA.</p>
        </div>
      </div>
    </div>
  );
};

const TicketList = ({ tickets, onViewTicket, isDark }) => {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const theme = getThemeClasses(isDark);

  const filteredTickets = tickets.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase()) || t.user.toLowerCase().includes(search.toLowerCase());
    let matchesFilter = true;
    
    // Filtragem por status e busca
    if (filter === 'ai') {
        matchesFilter = ['ai_analyzed', 'ai_resolved'].includes(t.status);
    } else if (filter === 'tech') {
        matchesFilter = ['tech_pending', 'tech_assigned', 'tech_analyzing', 'tech_resolved'].includes(t.status);
    }

    return matchesSearch && matchesFilter;
  });

  // Função para renderizar o cartão kanban
  const renderKanbanCard = (ticket) => (
    <div 
        key={ticket.id} 
        onClick={() => onViewTicket(ticket)}
        className={`${theme.cardBg} p-4 rounded-lg border shadow-sm cursor-pointer hover:border-cyan-500/50 hover:shadow-md transition-all group flex flex-col gap-3`}
    >
        <div className="flex justify-between items-start">
            <span className={`text-[10px] font-mono ${theme.textSecondary} border ${theme.divider} px-1.5 py-0.5 rounded`}>{ticket.id}</span>
            {ticket.priority === 'critical' && <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>}
        </div>
        
        <h4 className={`font-semibold font-body text-sm ${theme.textPrimary} leading-tight line-clamp-2`}>{ticket.title}</h4>
        
        <div className="mt-auto pt-3 border-t border-dashed border-opacity-10 border-gray-500 flex items-center justify-between">
             <div className="flex items-center gap-2">
                <div className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold ${isDark ? 'bg-zinc-800 text-zinc-400' : 'bg-slate-200 text-slate-600'}`}>
                    {ticket.user.charAt(0)}
                </div>
                <span className={`text-xs ${theme.textSecondary} font-body truncate max-w-[80px]`}>{ticket.user}</span>
             </div>
             <span className={`text-[10px] ${theme.textSecondary} flex items-center gap-1`}>
                <Clock size={10}/> {ticket.date}
             </span>
        </div>
    </div>
  );

  // Colunas para o modo IA
  const aiColumns = [
    { id: 'ai_analyzed', label: 'Analisada por IA', color: 'text-purple-400' },
    { id: 'ai_resolved', label: 'Finalizado por IA', color: 'text-zinc-400' },
  ];

  // Colunas para o modo Técnico
  const techColumns = [
    { id: 'tech_pending', label: 'Pendente', color: 'text-red-400' },
    { id: 'tech_assigned', label: 'Atribuído', color: 'text-yellow-400' },
    { id: 'tech_analyzing', label: 'Em Análise', color: 'text-green-400' },
    { id: 'tech_resolved', label: 'Resolvido', color: 'text-zinc-400' },
  ];

  const renderScrumBoard = (columns) => (
    <div className="flex gap-4 overflow-x-auto pb-4 h-[calc(100vh-280px)] items-start">
        {columns.map(col => {
            const colTickets = filteredTickets.filter(t => t.status === col.id);
            return (
                <div key={col.id} className={`flex-1 min-w-[280px] max-w-[320px] rounded-xl border ${theme.divider} bg-opacity-50 flex flex-col h-full ${isDark ? 'bg-zinc-950/30' : 'bg-slate-50/50'}`}>
                    {/* Column Header */}
                    <div className={`p-4 border-b ${theme.divider} flex justify-between items-center rounded-t-xl ${theme.colHeaderBg}`}>
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${col.color.replace('text-', 'bg-')}`}></div>
                            <span className={`font-bold font-title text-xs uppercase tracking-wider ${theme.textPrimary}`}>{col.label}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${isDark ? 'bg-zinc-800 text-zinc-400' : 'bg-slate-200 text-slate-600'}`}>
                            {colTickets.length}
                        </span>
                    </div>
                    {/* Column Body */}
                    <div className="p-3 space-y-3 overflow-y-auto flex-1 scrollbar-hide">
                        {colTickets.map(ticket => renderKanbanCard(ticket))}
                        {colTickets.length === 0 && (
                            <div className={`text-center py-8 text-[10px] uppercase tracking-widest border-2 border-dashed ${theme.divider} rounded-lg opacity-30 ${theme.textSecondary}`}>
                                Vazio
                            </div>
                        )}
                    </div>
                </div>
            )
        })}
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pt-6 h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
        <div>
            <h2 className={`text-2xl font-bold font-title ${theme.textPrimary} tracking-tight`}>CHAMADOS</h2>
            <p className={`${theme.textSecondary} text-sm font-body tracking-tight`}>Gerenciamento de solicitações.</p>
        </div>
        <div className="relative">
            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 ${theme.textSecondary}`} size={16} />
            <input 
                type="text" 
                placeholder="Buscar..." 
                className={`${theme.inputBg} ${theme.textPrimary} font-body text-sm pl-9 pr-4 py-2 rounded-md outline-none border w-full md:w-64 transition-all`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide shrink-0">
        {['all', 'ai', 'tech'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded text-xs font-bold uppercase tracking-wider font-body transition-colors whitespace-nowrap border ${
              filter === f 
                ? `${isDark ? 'bg-purple-900/20 text-purple-400 border-purple-800' : 'bg-purple-100 text-purple-700 border-purple-200'}` 
                : `${isDark ? 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:bg-zinc-800' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`
            }`}
          >
            {f === 'all' ? 'Todos (Lista)' : f === 'ai' ? 'IA Status (Kanban)' : 'Técnico Status (Kanban)'}
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-0">
          {filter === 'all' ? (
              <div className={`${theme.cardBg} border rounded-lg overflow-hidden`}>
                <table className="w-full text-left border-collapse">
                  <thead className={`${isDark ? 'bg-zinc-900/50' : 'bg-slate-50'} ${theme.textSecondary} text-[10px] uppercase tracking-wider font-title font-bold`}>
                    <tr>
                      <th className="p-4">Chamado</th>
                      <th className="p-4 hidden md:table-cell">Solicitante</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right"></th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${theme.divider}`}>
                    {filteredTickets.map(ticket => (
                      <tr key={ticket.id} className={`${theme.hoverBg} transition-colors group cursor-pointer`} onClick={() => onViewTicket(ticket)}>
                        <td className="p-4">
                          <div className={`font-semibold font-body tracking-tight ${theme.textPrimary}`}>{ticket.title}</div>
                          <div className={`text-xs ${theme.textSecondary} font-body mt-0.5`}>{ticket.id} • {ticket.date}</div>
                        </td>
                        <td className={`p-4 ${theme.textSecondary} text-sm font-body hidden md:table-cell`}>{ticket.user}</td>
                        <td className="p-4"><StatusBadge status={ticket.status} isDark={isDark} /></td>
                        <td className="p-4 text-right">
                          <ChevronRight size={16} className={`${theme.textSecondary}`} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
          ) : filter === 'ai' ? (
              renderScrumBoard(aiColumns)
          ) : (
              renderScrumBoard(techColumns)
          )}
      </div>
    </div>
  );
};

const TimelineItem = ({ item, isDark }) => {
  // Mapeamento de cores para os Boxes da Timeline
  const getColor = (status) => {
    switch (status) {
        case 'ai_analyzed': return isDark ? 'border-purple-800 bg-purple-900/20 text-purple-200' : 'border-purple-200 bg-purple-50 text-purple-800';
        case 'tech_pending': return isDark ? 'border-red-800 bg-red-900/20 text-red-200' : 'border-red-200 bg-red-50 text-red-800';
        case 'ai_resolved': return isDark ? 'border-zinc-700 bg-zinc-800/50 text-zinc-400' : 'border-zinc-200 bg-zinc-100 text-zinc-600';
        case 'tech_assigned': return isDark ? 'border-yellow-800 bg-yellow-900/20 text-yellow-200' : 'border-yellow-200 bg-yellow-50 text-yellow-800';
        case 'tech_analyzing': return isDark ? 'border-green-800 bg-green-900/20 text-green-200' : 'border-green-200 bg-green-50 text-green-800';
        case 'tech_resolved': return isDark ? 'border-zinc-700 bg-zinc-800/50 text-zinc-400' : 'border-zinc-200 bg-zinc-100 text-zinc-600';
        default: return isDark ? 'border-zinc-800 bg-zinc-900 text-zinc-300' : 'border-slate-200 bg-white text-slate-700';
    }
  };

  const styles = getColor(item.status);

  return (
    <div className="flex gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex flex-col items-center">
        <div className={`w-3 h-3 rounded-full mt-2 ${item.status.includes('ai') ? 'bg-purple-500' : item.status.includes('pending') ? 'bg-red-500' : 'bg-zinc-500'}`}></div>
        <div className={`w-px h-full ${isDark ? 'bg-zinc-800' : 'bg-slate-200'} my-2`}></div>
      </div>
      <div className={`flex-1 p-4 rounded-lg border mb-4 ${styles}`}>
        <div className="flex justify-between items-start mb-2">
            <span className="font-bold font-title text-sm uppercase tracking-wide flex items-center gap-2">
                {item.status.includes('ai') && <Bot size={14}/>}
                {item.author}
            </span>
            <span className="text-[10px] opacity-70 font-body">{item.time}</span>
        </div>
        <p className="text-sm font-body font-medium leading-relaxed">
            {item.text}
        </p>

        {/* LISTA DE SOLUÇÕES DA IA */}
        {item.solutions && (
            <div className={`mt-4 p-3 rounded-md ${isDark ? 'bg-black/20' : 'bg-white/50'} border ${isDark ? 'border-purple-500/20' : 'border-purple-200'}`}>
                <p className="text-[10px] uppercase font-bold tracking-wider opacity-90 mb-3 flex items-center gap-1.5">
                    <Lightbulb size={12} className={isDark ? 'text-yellow-400' : 'text-yellow-600'}/>
                    Top 5 Soluções Sugeridas
                </p>
                <ul className="space-y-2.5">
                    {item.solutions.map((sol, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm font-body group">
                            <span className={`font-mono text-[10px] flex items-center justify-center w-4 h-4 rounded-full border ${isDark ? 'border-purple-500/50 text-purple-300' : 'border-purple-300 text-purple-700'}`}>
                                {i+1}
                            </span>
                            <span className="opacity-90">{sol}</span>
                        </li>
                    ))}
                </ul>
            </div>
        )}
      </div>
    </div>
  );
};

const TicketDetail = ({ ticket, onBack, onStatusChange, isDark }) => {
  const theme = getThemeClasses(isDark);
  
  // Função para determinar quais botões mostrar baseado no status atual
  const renderActions = () => {
    switch (ticket.status) {
        case 'ai_analyzed':
            return (
                <div className="grid grid-cols-1 gap-3">
                    <button 
                        onClick={() => onStatusChange(ticket.id, 'ai_resolved', 'Usuário confirmou resolução com uma das sugestões da IA.')}
                        className={`p-3 rounded-lg border flex items-center justify-center gap-2 hover:bg-opacity-80 transition-all ${isDark ? 'bg-zinc-800 border-zinc-700 text-zinc-300' : 'bg-zinc-100 border-zinc-300 text-zinc-700'}`}
                    >
                        <Check size={18} />
                        <span className="font-bold font-title text-xs uppercase">Resolvido (Finalizar)</span>
                    </button>
                    <button 
                        onClick={() => onStatusChange(ticket.id, 'tech_pending', 'Nenhuma sugestão funcionou. Solicitando técnico.')}
                        className={`p-3 rounded-lg border flex items-center justify-center gap-2 hover:bg-opacity-80 transition-all ${isDark ? 'bg-red-900/20 border-red-800 text-red-400' : 'bg-red-50 border-red-200 text-red-700'}`}
                    >
                        <UserPlus size={18} />
                        <span className="font-bold font-title text-xs uppercase">Solicitar Técnico</span>
                    </button>
                </div>
            );
        case 'tech_pending':
            return (
                <button 
                    onClick={() => onStatusChange(ticket.id, 'tech_assigned', 'Técnico assumiu o chamado.')}
                    className={`w-full p-4 rounded-lg border flex items-center justify-center gap-2 hover:bg-opacity-80 transition-all ${isDark ? 'bg-yellow-900/20 border-yellow-800 text-yellow-400' : 'bg-yellow-50 border-yellow-200 text-yellow-700'}`}
                >
                    <Briefcase size={20} />
                    <span className="font-bold font-title text-sm uppercase">Atribuir a Mim (Técnico)</span>
                </button>
            );
        case 'tech_assigned':
            return (
                <button 
                    onClick={() => onStatusChange(ticket.id, 'tech_analyzing', 'Técnico iniciou a análise.')}
                    className={`w-full p-4 rounded-lg border flex items-center justify-center gap-2 hover:bg-opacity-80 transition-all ${isDark ? 'bg-green-900/20 border-green-800 text-green-400' : 'bg-green-50 border-green-200 text-green-700'}`}
                >
                    <Play size={20} />
                    <span className="font-bold font-title text-sm uppercase">Iniciar Análise</span>
                </button>
            );
        case 'tech_analyzing':
            return (
                <button 
                    onClick={() => onStatusChange(ticket.id, 'tech_resolved', 'Técnico finalizou o chamado.')}
                    className={`w-full p-4 rounded-lg border flex items-center justify-center gap-2 hover:bg-opacity-80 transition-all ${isDark ? 'bg-zinc-800 border-zinc-700 text-zinc-300' : 'bg-zinc-100 border-zinc-300 text-zinc-700'}`}
                >
                    <CheckCircle2 size={20} />
                    <span className="font-bold font-title text-sm uppercase">Finalizar Chamado</span>
                </button>
            );
        default: // Resolved
            return (
                <div className={`w-full p-4 rounded-lg border text-center ${isDark ? 'bg-zinc-900/50 border-zinc-800 text-zinc-500' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                    <span className="font-bold font-title text-sm uppercase">Chamado Encerrado</span>
                </div>
            );
    }
  };

  return (
    <div className="h-full flex flex-col animate-in fade-in zoom-in-95 duration-300 pt-4">
      <div className="flex items-center gap-4 mb-6 pt-2">
        <button onClick={onBack} className={`${theme.textSecondary} hover:${theme.textPrimary} transition-colors flex items-center gap-1 text-sm font-body font-medium`}>
          &larr; Voltar
        </button>
        <div className={`h-4 w-px ${isDark ? 'bg-zinc-800' : 'bg-slate-300'} mx-2`}></div>
        <h2 className={`text-xl font-bold font-title ${theme.textPrimary} flex-1 truncate uppercase`}>{ticket.title}</h2>
        <div className="hidden md:block"><StatusBadge status={ticket.status} isDark={isDark} /></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0 pb-6">
        {/* Info Lateral Minimalista */}
        <div className={`${theme.cardBg} border rounded-lg p-6 h-fit space-y-8`}>
            <div>
                <h3 className={`text-[10px] uppercase tracking-wider ${theme.textSecondary} font-title font-bold mb-4`}>Detalhes</h3>
                <div className="space-y-4">
                    <div>
                        <label className={`text-[10px] ${theme.textSecondary} block mb-1 font-body uppercase`}>Solicitante</label>
                        <div className={`flex items-center gap-2 ${theme.textPrimary} text-sm font-body`}>
                            <div className={`w-5 h-5 rounded ${isDark ? 'bg-zinc-800' : 'bg-slate-200'} flex items-center justify-center text-[10px] font-bold`}>
                                {ticket.user.charAt(0)}
                            </div>
                            {ticket.user}
                        </div>
                    </div>
                    <div>
                        <label className={`text-[10px] ${theme.textSecondary} block mb-1 font-body uppercase`}>Prioridade</label>
                        <span className={`text-xs font-bold font-body uppercase tracking-wider ${
                            ticket.priority === 'critical' ? 'text-red-500' : 
                            ticket.priority === 'high' ? 'text-orange-500' : theme.textSecondary
                        }`}>
                            {ticket.priority}
                        </span>
                    </div>
                </div>
            </div>

            {/* Actions Area - Movemos os botões para cá para ficarem sempre visíveis */}
            <div className={`pt-4 border-t ${theme.divider}`}>
                <h3 className={`text-[10px] uppercase tracking-wider ${theme.textAccent} font-title font-bold mb-4 flex items-center gap-2`}>
                    Ações Disponíveis
                </h3>
                {renderActions()}
            </div>
        </div>

        {/* Timeline Area (Antigo Chat) */}
        <div className={`lg:col-span-2 ${theme.cardBg} border rounded-lg flex flex-col overflow-hidden shadow-sm`}>
          <div className={`p-4 border-b ${theme.divider} flex justify-between items-center`}>
            <span className={`font-bold font-title ${theme.textPrimary} flex items-center gap-2 text-sm uppercase tracking-wide`}>
              <Activity size={14} className={theme.textAccent}/> Linha do Tempo
            </span>
            <button className={`${theme.textSecondary} hover:${theme.textPrimary}`}><MoreVertical size={16}/></button>
          </div>
          
          <div className={`flex-1 overflow-y-auto p-8 space-y-2 ${isDark ? 'bg-black/20' : 'bg-slate-50/50'}`}>
            {ticket.timeline && ticket.timeline.map((item, idx) => (
                <TimelineItem key={idx} item={item} isDark={isDark} />
            ))}
            {(!ticket.timeline || ticket.timeline.length === 0) && (
                <div className="text-center opacity-50 py-10 font-body">Nenhuma atividade registrada.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- APP PRINCIPAL ---

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  
  // Novos Estados
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  const theme = getThemeClasses(isDarkMode);

  const handleViewTicket = (ticket) => {
    setSelectedTicket(ticket);
    setCurrentView('detail');
  };

  const handleStatusChange = (ticketId, newStatus, actionText) => {
    const newTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    let author = 'Sistema';
    
    // Determinar autor baseado no status (Simulação)
    if (newStatus === 'tech_pending' || newStatus === 'ai_resolved') author = 'Usuário';
    else if (newStatus.includes('tech')) author = 'Técnico';

    const updatedTickets = tickets.map(t => {
        if (t.id === ticketId) {
            const newEvent = { 
                type: 'status_change', 
                author: author, 
                text: actionText, 
                time: newTime, 
                status: newStatus 
            };
            
            // Cria array de timeline se não existir
            const currentTimeline = t.timeline || [];
            
            return { 
                ...t, 
                status: newStatus,
                timeline: [...currentTimeline, newEvent]
            };
        }
        return t;
    });

    setTickets(updatedTickets);
    // Atualiza o ticket selecionado para refletir imediatamente
    setSelectedTicket(updatedTickets.find(t => t.id === ticketId));
  };

  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);

  const NavItem = ({ id, icon: Icon, label }) => (
    <button 
      onClick={() => {
        setCurrentView(id);
        setSidebarOpen(false); // Fecha sidebar no mobile/desktop ao clicar
      }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-md transition-all duration-200 group text-sm font-body font-medium tracking-tight ${
        currentView === id || (id === 'tickets' && currentView === 'detail')
          ? `${isDarkMode ? 'bg-cyan-900/20 text-cyan-400' : 'bg-blue-50 text-blue-700'}` 
          : `${theme.textSecondary} hover:${theme.hoverBg} hover:${theme.textPrimary}`
      }`}
    >
      <Icon size={18} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className={`flex h-screen font-sans selection:bg-cyan-500/30 selection:text-cyan-200 overflow-hidden transition-colors duration-500 ${theme.bg}`}>
      <FontStyles />
      
      {/* HEADER LOGO CENTRALIZADO */}
      <div className="absolute top-0 left-0 w-full flex justify-center p-4 z-20 pointer-events-none">
        <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full backdrop-blur-md border shadow-lg pointer-events-auto ${theme.logoBg}`}>
           <Bot size={18} className={theme.textAccent} />
           <span className={`font-title font-bold text-sm tracking-widest ${theme.textPrimary}`}>OMNIDESK<span className={theme.textAccent}>.AI</span></span>
        </div>
      </div>

      {/* Botão Menu (Sempre visível no topo esquerdo) */}
      <div className={`fixed top-0 left-0 p-4 z-50 flex items-center gap-4 ${isSidebarOpen ? 'ml-64' : 'ml-0'} transition-all duration-300`}>
        <button 
          onClick={toggleSidebar}
          className={`p-2 rounded-md ${isDarkMode ? 'bg-black text-white hover:bg-zinc-800' : 'bg-white text-slate-800 hover:bg-slate-100 shadow-sm'} border ${theme.divider} transition-colors`}
        >
          <Menu size={20} />
        </button>
      </div>

      {/* Overlay para fechar sidebar clicando fora (Mobile) */}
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
            <div className={`w-8 h-8 rounded flex items-center justify-center ${isDarkMode ? 'bg-cyan-500 text-black' : 'bg-blue-600 text-white'}`}>
              <Bot size={18} />
            </div>
            <div>
              <h1 className={`font-title font-bold text-base leading-tight ${theme.textPrimary}`}>OmniDesk</h1>
            </div>
          </div>
          <button onClick={toggleSidebar} className={`lg:hidden ${theme.textSecondary}`}>
            <X size={20}/>
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <NavItem id="dashboard" icon={LayoutDashboard} label="Dashboard" />
          <NavItem id="tickets" icon={Ticket} label="Chamados" />
          
          <div className={`pt-8 pb-2 px-4 text-[10px] font-bold uppercase tracking-widest font-title ${theme.textSecondary}`}>Sistema</div>
          <button className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-body font-medium tracking-tight ${theme.textSecondary} hover:${theme.hoverBg} hover:${theme.textPrimary} transition-colors`}>
            <Settings size={18} />
            <span className="font-medium">Configurações</span>
          </button>
        </nav>

        {/* Theme Switcher & User Profile */}
        <div className={`p-4 border-t border-dashed border-opacity-20 space-y-4`}>
          
          {/* Switch de Tema */}
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`w-full flex items-center justify-between p-3 rounded-md border ${theme.divider} ${theme.hoverBg} transition-colors group`}
          >
             <span className={`text-xs font-medium font-body tracking-tight ${theme.textSecondary} group-hover:${theme.textPrimary} flex items-center gap-2`}>
                {isDarkMode ? <Moon size={14}/> : <Sun size={14}/>}
                {isDarkMode ? 'Modo Escuro' : 'Modo Claro'}
             </span>
             <div className={`w-8 h-4 rounded-full relative transition-colors ${isDarkMode ? 'bg-cyan-900' : 'bg-slate-300'}`}>
                <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all ${isDarkMode ? 'left-4.5' : 'left-0.5'}`} style={{ left: isDarkMode ? '18px' : '2px' }}></div>
             </div>
          </button>

          <div className={`flex items-center gap-3 pt-2`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold font-title ${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-slate-200 text-slate-600'}`}>AD</div>
            <div className="overflow-hidden">
              <p className={`text-xs font-bold font-title ${theme.textPrimary} truncate`}>Admin</p>
              <p className={`text-[10px] font-body ${theme.textSecondary} truncate`}>Logado</p>
            </div>
            <LogOut size={14} className={`ml-auto ${theme.textSecondary} cursor-pointer hover:text-red-400`} />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className={`flex-1 overflow-auto relative transition-all duration-300 p-8 pt-20 h-full`}>
        <div className="max-w-6xl mx-auto h-full flex flex-col">
          {currentView === 'dashboard' && <Dashboard tickets={tickets} isDark={isDarkMode} />}
          {currentView === 'tickets' && <TicketList tickets={tickets} onViewTicket={handleViewTicket} isDark={isDarkMode} />}
          {currentView === 'detail' && <TicketDetail ticket={selectedTicket} onBack={() => setCurrentView('tickets')} onStatusChange={handleStatusChange} isDark={isDarkMode} />}
        </div>
      </main>
    </div>
  );
}