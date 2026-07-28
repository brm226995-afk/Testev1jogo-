import { useState } from 'react';
import { FootballPlayer } from '../types';
import { PlayerEditor } from './PlayerEditor';
import { Plus, Edit2, User } from 'lucide-react';

export const SquadView = ({ squad, setSquad }: { squad: FootballPlayer[], setSquad: (squad: FootballPlayer[]) => void }) => {
  const [editingPlayer, setEditingPlayer] = useState<FootballPlayer | undefined>(undefined);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  const handleSavePlayer = (player: FootballPlayer) => {
    if (squad.find(p => p.id === player.id)) {
      // Edit
      setSquad(squad.map(p => p.id === player.id ? player : p));
    } else {
      // Create
      setSquad([...squad, player]);
    }
    setIsEditorOpen(false);
  };

  return (
    <div className="p-4 bg-gray-900 h-full overflow-y-auto text-white relative">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl text-yellow-400 font-black uppercase">Meu Elenco</h2>
        <button 
          onClick={() => { setEditingPlayer(undefined); setIsEditorOpen(true); }}
          className="bg-green-600 hover:bg-green-500 text-white font-bold py-1.5 px-3 rounded flex items-center gap-1 shadow"
        >
          <Plus size={16} /> Criar Jogador 3D
        </button>
      </div>
      
      <div className="bg-slate-800 rounded shadow overflow-hidden">
        <div className="flex bg-slate-700 p-2 font-bold text-xs uppercase text-gray-300 border-b border-slate-600">
          <div className="w-12 text-center">POS</div>
          <div className="flex-1">NOME / 3D</div>
          <div className="w-16 text-center">OVR</div>
          <div className="w-24 text-right">SALÁRIO</div>
          <div className="w-10 text-center"></div>
        </div>
                {['GK', 'DEF', 'MID', 'ATK'].map(pos => (
          squad.filter(p => p.position === pos).map((player, idx) => {
            const expectedWage = Math.floor((player.value || 0) * 0.05);
            const isHappy = player.wage >= expectedWage;

            return (
            <div key={player.id} className="flex items-center p-2 text-sm border-b border-slate-700 bg-slate-800">
              <div className="w-12 text-center font-bold text-yellow-400 text-xs">{player.position}</div>
              <div className="flex-1 truncate font-bold flex flex-col justify-center">
                 <div className="flex items-center gap-2">
                   {player.name}
                   <span title={isHappy ? "Satisfeito com o salário" : "Insatisfeito com o salário"} className="text-xs">
                     {isHappy ? "😊" : "😠"}
                   </span>
                 </div>
                 <div className="text-[10px] text-gray-400 font-normal mt-0.5 flex items-center gap-1">
                   <User size={10} /> {player.age || 25}y | {player.hair || 'Curto'} | {player.beard || 'Sem barba'}
                 </div>
              </div>
              <div className="w-16 text-center">
                <span className="bg-slate-700 px-2 py-0.5 rounded font-bold">{player.rating}</span>
              </div>
              <div className="w-24 text-right text-green-400">€ {player.wage}</div>
              <div className="w-10 flex justify-center">
                <button 
                  onClick={() => { setEditingPlayer(player); setIsEditorOpen(true); }}
                  className="text-gray-400 hover:text-white p-1"
                >
                  <Edit2 size={14} />
                </button>
              </div>
            </div>
          )})
        ))}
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
