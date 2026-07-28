import React, { useState } from 'react';
import { FootballPlayer } from '../types';
import { X, Save } from 'lucide-react';

interface PlayerEditorProps {
  player?: FootballPlayer;
  onSave: (player: FootballPlayer) => void;
  onClose: () => void;
}

export const PlayerEditor = ({ player, onSave, onClose }: PlayerEditorProps) => {
  const [formData, setFormData] = useState<Partial<FootballPlayer>>(player || {
    id: Math.random().toString(),
    name: '',
    position: 'MID',
    rating: 60,
    wage: 1000,
    value: 50000,
    age: 20,
    nationality: 'Brasil',
    hair: 'Curto',
    beard: 'Sem barba',
    weight: 75,
    boots: 'Pretas'
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: name === 'age' || name === 'weight' ? Number(value) : value 
    }));
  };

  const handleSave = () => {
    if (!formData.name) return;
    onSave(formData as FootballPlayer);
  };

  return (
    <div className="absolute inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="bg-gray-900 border-2 border-yellow-500 rounded-lg w-full max-w-md p-4 text-white">
        <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
          <h2 className="text-xl font-bold text-yellow-400">{player ? 'Editar Jogador (3D)' : 'Criar Jogador 3D'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><X size={20} /></button>
        </div>
        
        {/* Fake 3D Preview (Using emojis/UI blocks to represent the avatar) */}
        <div className="flex justify-center mb-4">
          <div className="w-24 h-24 bg-gray-800 rounded-lg flex flex-col items-center justify-center border border-gray-600 shadow-inner">
            <div className="text-3xl mb-1">
               {formData.hair === 'Curto' ? '🧑' : formData.hair === 'Longo' ? '👱' : '🦲'}
            </div>
            <div className="text-xs text-gray-400">{formData.beard}</div>
            <div className="text-xs text-gray-500">{formData.weight}kg</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <label className="block text-gray-400 text-xs mb-1">Nome</label>
            <input type="text" name="name" value={formData.name || ''} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 p-1.5 rounded" />
          </div>
          <div>
            <label className="block text-gray-400 text-xs mb-1">Idade</label>
            <input type="number" name="age" value={formData.age || ''} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 p-1.5 rounded" />
          </div>
          <div>
            <label className="block text-gray-400 text-xs mb-1">Nacionalidade</label>
            <input type="text" name="nationality" value={formData.nationality || ''} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 p-1.5 rounded" />
          </div>
          <div>
            <label className="block text-gray-400 text-xs mb-1">Posição</label>
            <select name="position" value={formData.position || 'MID'} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 p-1.5 rounded">
              <option value="GK">Goleiro</option>
              <option value="DEF">Defesa</option>
              <option value="MID">Meio-campo</option>
              <option value="ATK">Ataque</option>
            </select>
          </div>
          <div>
            <label className="block text-gray-400 text-xs mb-1">Cabelo (3D)</label>
            <select name="hair" value={formData.hair || 'Curto'} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 p-1.5 rounded">
              <option value="Curto">Curto</option>
              <option value="Longo">Longo</option>
              <option value="Careca">Careca</option>
              <option value="Moicano">Moicano</option>
            </select>
          </div>
          <div>
            <label className="block text-gray-400 text-xs mb-1">Barba (3D)</label>
            <select name="beard" value={formData.beard || 'Sem barba'} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 p-1.5 rounded">
              <option value="Sem barba">Sem barba</option>
              <option value="Cavanhaque">Cavanhaque</option>
              <option value="Cheia">Cheia</option>
              <option value="Bigode">Bigode</option>
            </select>
          </div>
          <div>
            <label className="block text-gray-400 text-xs mb-1">Peso (kg)</label>
            <input type="number" name="weight" value={formData.weight || ''} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 p-1.5 rounded" />
          </div>
          <div>
            <label className="block text-gray-400 text-xs mb-1">Chuteira</label>
            <select name="boots" value={formData.boots || 'Pretas'} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 p-1.5 rounded">
              <option value="Pretas">Pretas Clássicas</option>
              <option value="Neon">Neon Flash</option>
              <option value="Ouro">Ouro Premium</option>
            </select>
          </div>
          <div className="col-span-2 mt-2 pt-2 border-t border-gray-700">
            <label className="block text-yellow-400 text-xs mb-1 font-bold">Salário (Influencia o desempenho na partida)</label>
            <input type="number" name="wage" value={formData.wage || 0} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 p-1.5 rounded" />
            <div className="text-[10px] text-gray-500 mt-1">Salário ideal sugerido: €{Math.floor((formData.value || 0) * 0.05)}</div>
          </div>
        </div>

        <button 
          onClick={handleSave}
          className="mt-6 w-full bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded flex items-center justify-center gap-2 transition-colors"
        >
          <Save size={16} /> Salvar Jogador
        </button>
      </div>
    </div>
  );
};
