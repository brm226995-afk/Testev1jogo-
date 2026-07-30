import { useState } from 'react';
import { FootballPlayer } from '../types';
import { PlayerEditor } from './PlayerEditor';
import { Plus, Edit2, User, Users, Shield, Zap, Smile, Frown, DollarSign, Award, RefreshCw } from 'lucide-react';

export const SquadView = ({ squad, setSquad }: { squad: FootballPlayer[], setSquad: (squad: FootballPlayer[]) => void }) => {
  const [editingPlayer, setEditingPlayer] = useState<FootballPlayer | undefined>(undefined);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [filterPos, setFilterPos] = useState<string>('ALL');

  const handleSavePlayer = (player: FootballPlayer) => {
    if (squad.find(p => p.id === player.id)) {
      setSquad(squad.map(p => p.id === player.id ? player : p));
    } else {
      setSquad([...squad, player]);
    }
    setIsEditorOpen(false);
  };

  const handleAdjustWage = (player: FootballPlayer) => {
    const expectedWage = Math.floor((player.value || 0) * 0.05);
    const newWage = Math.max(player.wage + 500, expectedWage);
    setSquad(squad.map(p => p.id === player.id ? { ...p, wage: newWage } : p));
    alert(`💰 Salário de ${player.name} reajustado para € ${newWage.toLocaleString()}/jogo! Atleta satisfeito.`);
  };

  const avgRating = Math.round(squad.reduce((acc, p) => acc + p.rating, 0) / (squad.length || 1));
  const totalWage = squad.reduce((acc, p) => acc + p.wage, 0);

  const filteredSquad = squad.filter(p => filterPos === 'ALL' ? true : p.position === filterPos);

  return (
    <div className="p-4 sm:p-6 bg-slate-50 h-full overflow-y-auto text-slate-900 relative pb-28">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <Users size={22} />
            </span>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Gestão do Elenco</h2>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1">
            {squad.length} Atletas registrados no plantel profissional.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-white border border-slate-200 px-4 py-2 rounded-2xl shadow-sm flex items-center gap-3">
            <Award size={18} className="text-amber-500" />
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Média Geral (OVR)</div>
              <div className="text-sm font-black text-slate-900">{avgRating} pts</div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 px-4 py-2 rounded-2xl shadow-sm flex items-center gap-3">
            <DollarSign size={18} className="text-emerald-600" />
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Folha Semanal</div>
              <div className="text-sm font-black text-emerald-600">€ {totalWage.toLocaleString()}</div>
            </div>
          </div>

          <button 
            onClick={() => { setEditingPlayer(undefined); setIsEditorOpen(true); }}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-2.5 px-4 rounded-xl flex items-center gap-2 shadow-md hover:shadow-emerald-600/30 transition-all text-xs uppercase active:scale-95"
          >
            <Plus size={16} /> Criar Jogador 3D
          </button>
        </div>
      </div>

      {/* Position Filter Tabs */}
      <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1 scrollbar-none">
        {['ALL', 'GK', 'DEF', 'MID', 'ATK'].map(pos => (
          <button
            key={pos}
            onClick={() => setFilterPos(pos)}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-all whitespace-nowrap ${
              filterPos === pos
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            {pos === 'ALL' ? 'Todo o Elenco' : pos}
          </button>
        ))}
      </div>

      {/* Squad Table / Cards */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="hidden sm:flex bg-slate-100 p-3.5 font-black text-xs uppercase text-slate-500 border-b border-slate-200">
          <div className="w-16 text-center">POS</div>
          <div className="flex-1">ATLETA / VISUAL 3D</div>
          <div className="w-20 text-center">OVR</div>
          <div className="w-28 text-right">SALÁRIO / JOGO</div>
          <div className="w-28 text-center">AÇÕES</div>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredSquad.map((player) => {
            const expectedWage = Math.floor((player.value || 0) * 0.05);
            const isHappy = player.wage >= expectedWage;

            return (
              <div 
                key={player.id} 
                className="p-3.5 sm:p-4 hover:bg-emerald-50/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                {/* Position Badge */}
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-black text-white shadow-sm shrink-0 ${
                    player.position === 'GK' ? 'bg-amber-500' :
                    player.position === 'DEF' ? 'bg-blue-600' :
                    player.position === 'MID' ? 'bg-emerald-600' : 'bg-rose-600'
                  }`}>
                    <span className="text-[10px] uppercase font-bold opacity-80">{player.position}</span>
                    <span className="text-base leading-tight">{player.rating}</span>
                  </div>

                  {/* Player Info */}
                  <div>
                    <div className="flex items-center gap-2 font-black text-base text-slate-900">
                      {player.name}
                      <span 
                        title={isHappy ? "Satisfeito com o contrato" : "Insatisfeito com o salário"}
                        className="text-sm cursor-help"
                      >
                        {isHappy ? "😊" : "😠"}
                      </span>
                    </div>

                    <div className="text-xs text-slate-500 font-medium mt-0.5 flex flex-wrap items-center gap-2">
                      <span>{player.age || 25} anos</span>
                      <span>•</span>
                      <span>Cabelo: {player.hair || 'Curto'}</span>
                      <span>•</span>
                      <span>Barba: {player.beard || 'Sem barba'}</span>
                    </div>
                  </div>
                </div>

                {/* Desktop OVR, Wage, Actions */}
                <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                  <div className="text-left sm:text-right">
                    <div className="text-[10px] text-slate-400 font-bold uppercase">Salário Atual</div>
                    <div className="font-extrabold text-emerald-700 text-sm">€ {player.wage.toLocaleString()} / jogo</div>
                  </div>

                  <div className="flex items-center gap-2">
                    {!isHappy && (
                      <button
                        onClick={() => handleAdjustWage(player)}
                        className="bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs px-3 py-1.5 rounded-xl transition-all border border-amber-300"
                        title="Aumentar salário para agradar o jogador"
                      >
                        Renovar
                      </button>
                    )}

                    <button 
                      onClick={() => { setEditingPlayer(player); setIsEditorOpen(true); }}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 rounded-xl transition-all border border-slate-200"
                      title="Editar características 3D do jogador"
                    >
                      <Edit2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {isEditorOpen && (
        <PlayerEditor 
          player={editingPlayer} 
          onSave={handleSavePlayer} 
          onClose={() => setIsEditorOpen(false)} 
        />
      )}
    </div>
  );
};
