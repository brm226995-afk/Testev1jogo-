import { Message } from '../types';

export const MessagesView = ({ messages }: { messages: Message[] }) => {
  return (
    <div className="p-4 bg-gray-900 h-full overflow-y-auto text-white">
      <h2 className="text-2xl mb-4 text-yellow-400 font-black uppercase">Caixa de Entrada</h2>
      
      {messages.length === 0 ? (
        <div className="text-center p-8 bg-slate-800 rounded">
          <div className="text-gray-500">Nenhuma mensagem recebida ainda.</div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {messages.slice().reverse().map((msg) => (
            <div key={msg.id} className={`bg-slate-800 p-4 rounded shadow border-l-4 ${!msg.read ? 'border-yellow-400 bg-slate-700/50' : 'border-slate-600'}`}>
              <div className="flex justify-between items-start mb-2">
                <div className="font-bold text-yellow-400">{msg.sender}</div>
                <div className="text-xs text-gray-400">Dia {msg.day}</div>
              </div>
              <div className="font-bold text-sm mb-2 text-white">{msg.subject}</div>
              <div className="text-sm text-gray-300 leading-relaxed">{msg.body}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
