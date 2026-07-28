import { GameState } from '../types';

export const StaffView = ({ gameState, setGameState }: { gameState: GameState, setGameState: any }) => {
  const handleHire = (role: 'assistant' | 'doctor' | 'physio' | 'scout', cost: number) => {
    if (gameState.balance >= cost && !gameState.staff[role]) {
      setGameState({
        ...gameState,
        balance: gameState.balance - cost,
        staff: { ...gameState.staff, [role]: true }
      });
    }
  };

  const staffOptions = [
    { id: 'assistant', name: 'Treinador Assistente', cost: 30000, desc: 'Melhora o desempenho do time nos jogos simulados e nos treinos.' },
    { id: 'doctor', name: 'Médico Chefe', cost: 40000, desc: 'Previne lesões graves no elenco e cuida da saúde do time.' },
    { id: 'physio', name: 'Fisioterapeuta', cost: 25000, desc: 'Acelera a recuperação da energia dos jogadores no intervalo de jogos.' },
    { id: 'scout', name: 'Olheiro Chefe', cost: 35000, desc: 'Encontra novos talentos para contratação no mercado.' }
  ] as const;

  return (
    <div className="p-4 bg-gray-900 h-full overflow-y-auto text-white">
      <h2 className="text-2xl mb-4 text-yellow-400 font-black uppercase">Comissão Técnica</h2>
      <p className="text-sm text-gray-400 mb-6">Contrate profissionais para melhorar a gestão do clube e o apoio do Conselho e Adeptos.</p>
      
      <div className="flex flex-col gap-4">
        {staffOptions.map(staff => (
          <div key={staff.id} className="bg-slate-800 p-4 rounded shadow flex justify-between items-center border-l-4 border-green-500 gap-2">
            <div className="flex-1">
              <div className="font-bold text-lg">{staff.name}</div>
              <div className="text-xs text-gray-400">{staff.desc}</div>
              <div className="text-sm text-yellow-400 font-bold mt-1">Custo: € {staff.cost.toLocaleString()}</div>
            </div>
            {gameState.staff[staff.id] ? (
              <span className="bg-green-600/30 text-green-400 px-4 py-2 rounded font-bold text-center text-xs shrink-0">Contratado</span>
            ) : (
              <button 
                onClick={() => handleHire(staff.id, staff.cost)}
                disabled={gameState.balance < staff.cost}
                className="bg-green-600 hover:bg-green-500 disabled:bg-gray-600 disabled:text-gray-400 text-white font-bold py-2 px-4 rounded shadow shrink-0 text-xs"
              >
                Contratar
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
