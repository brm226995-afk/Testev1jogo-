import React, { useState } from 'react';
import { Message } from '../types';
import { Mail, CheckCheck, Trash2, MailOpen, Briefcase, Award, Mic, Bell, Sparkles } from 'lucide-react';

export const MessagesView = ({ 
  messages, 
  setGameState 
}: { 
  messages: Message[]; 
  setGameState?: any;
}) => {
  const [filterCategory, setFilterCategory] = useState<'ALL' | 'UNREAD' | 'BOARD' | 'YOUTH' | 'MEDIA'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const handleMarkAllRead = () => {
    if (!setGameState) return;
    setGameState((prev: any) => ({
      ...prev,
      messages: prev.messages.map((m: Message) => ({ ...m, read: true }))
    }));
  };

  const handleToggleRead = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!setGameState) return;
    setGameState((prev: any) => ({
      ...prev,
      messages: prev.messages.map((m: Message) => m.id === id ? { ...m, read: !m.read } : m)
    }));
  };

  const handleDeleteMessage = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!setGameState) return;
    setGameState((prev: any) => ({
      ...prev,
      messages: prev.messages.filter((m: Message) => m.id !== id)
    }));
  };

  const unreadCount = messages.filter(m => !m.read).length;

  const filteredMessages = messages.slice().reverse().filter(msg => {
    if (filterCategory === 'UNREAD' && msg.read) return false;
    if (filterCategory === 'BOARD' && !msg.sender.toLowerCase().includes('diretoria') && !msg.sender.toLowerCase().includes('presidente')) return false;
    if (filterCategory === 'YOUTH' && !msg.sender.toLowerCase().includes('base')) return false;
    if (filterCategory === 'MEDIA' && !msg.sender.toLowerCase().includes('imprensa') && !msg.sender.toLowerCase().includes('tv')) return false;
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return msg.subject.toLowerCase().includes(term) || msg.body.toLowerCase().includes(term) || msg.sender.toLowerCase().includes(term);
    }
    return true;
  });

  const getSenderIcon = (sender: string) => {
    const s = sender.toLowerCase();
    if (s.includes('diretoria') || s.includes('presidente')) return <Briefcase size={18} className="text-emerald-700" />;
    if (s.includes('base') || s.includes('jovem')) return <Sparkles size={18} className="text-emerald-700" />;
    if (s.includes('imprensa') || s.includes('tv') || s.includes('repórter')) return <Mic size={18} className="text-emerald-700" />;
    if (s.includes('olheiro') || s.includes('mercado')) return <Award size={18} className="text-emerald-700" />;
    return <Mail size={18} className="text-emerald-700" />;
  };

  return (
    <div className="p-4 sm:p-6 bg-slate-50 h-full overflow-y-auto text-slate-900 pb-28">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <Mail size={22} />
            </span>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">
              Caixa de Entrada
            </h2>
            {unreadCount > 0 && (
              <span className="bg-emerald-600 text-white font-black text-xs px-3 py-1 rounded-full shadow-sm">
                {unreadCount} novas
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Comunicados da diretoria, categorias de base e imprensa do clube.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="flex items-center gap-2 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 border border-slate-200 px-4 py-2 rounded-xl transition-all shadow-sm active:scale-95"
          >
            <CheckCheck size={16} className="text-emerald-600" /> Marcar todas como lidas
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6 bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none flex-1">
          <button
            onClick={() => setFilterCategory('ALL')}
            className={`px-3.5 py-1.5 rounded-xl font-black text-xs uppercase transition-all whitespace-nowrap ${
              filterCategory === 'ALL' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 font-bold'
            }`}
          >
            Todas ({messages.length})
          </button>
          <button
            onClick={() => setFilterCategory('UNREAD')}
            className={`px-3.5 py-1.5 rounded-xl font-black text-xs uppercase transition-all whitespace-nowrap ${
              filterCategory === 'UNREAD' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 font-bold'
            }`}
          >
            Não Lidas ({unreadCount})
          </button>
          <button
            onClick={() => setFilterCategory('BOARD')}
            className={`px-3.5 py-1.5 rounded-xl font-black text-xs uppercase transition-all whitespace-nowrap ${
              filterCategory === 'BOARD' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 font-bold'
            }`}
          >
            Diretoria
          </button>
          <button
            onClick={() => setFilterCategory('YOUTH')}
            className={`px-3.5 py-1.5 rounded-xl font-black text-xs uppercase transition-all whitespace-nowrap ${
              filterCategory === 'YOUTH' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 font-bold'
            }`}
          >
            Base
          </button>
        </div>

        <div className="relative">
          <input
            type="text"
            placeholder="Buscar mensagens..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full sm:w-48 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-900 font-bold placeholder-slate-400 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Messages List */}
      {filteredMessages.length === 0 ? (
        <div className="text-center p-12 bg-white rounded-3xl border border-slate-200 my-4 shadow-sm">
          <Bell size={40} className="text-slate-300 mx-auto mb-3" />
          <h3 className="text-slate-800 font-black text-base mb-1">Nenhuma mensagem encontrada</h3>
          <p className="text-slate-500 text-xs max-w-xs mx-auto font-medium">
            {searchTerm || filterCategory !== 'ALL'
              ? 'Tente alterar os filtros ou o termo de busca para visualizar mensagens.'
              : 'Sua caixa de entrada está limpa! Novas mensagens aparecerão após eventos e partidas.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredMessages.map((msg) => (
            <div
              key={msg.id}
              onClick={(e) => handleToggleRead(msg.id, e)}
              className={`group relative p-4 sm:p-5 rounded-3xl transition-all cursor-pointer border ${
                !msg.read
                  ? 'bg-white border-2 border-emerald-400 shadow-md'
                  : 'bg-white border border-slate-200 shadow-sm opacity-90 hover:opacity-100'
              }`}
            >
              {!msg.read && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-10 bg-emerald-600 rounded-r-full" />
              )}

              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    {getSenderIcon(msg.sender)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-sm text-slate-900">{msg.sender}</span>
                      {!msg.read && (
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-full border border-emerald-200 uppercase">
                          Nova
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 font-bold">Rodada / Dia {msg.day}</div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => handleToggleRead(msg.id, e)}
                    className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-emerald-600 transition-colors"
                    title={msg.read ? "Marcar como não lida" : "Marcar como lida"}
                  >
                    {msg.read ? <Mail size={16} /> : <MailOpen size={16} className="text-emerald-600" />}
                  </button>
                  <button
                    onClick={(e) => handleDeleteMessage(msg.id, e)}
                    className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-rose-600 transition-colors"
                    title="Excluir mensagem"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div>
                <h4 className={`font-black text-base mb-1 ${!msg.read ? 'text-slate-900' : 'text-slate-700'}`}>
                  {msg.subject}
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                  {msg.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
