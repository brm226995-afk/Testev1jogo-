import { GameState, MatchResult } from '../types';
import { Newspaper } from 'lucide-react';

export const NewspaperView = ({ gameState, matchHistory }: { gameState: GameState, matchHistory: MatchResult[] }) => {
  
  // Get last 3 matches or so
  const recentMatches = matchHistory.slice(-3).reverse();
  const latestMatch = recentMatches[0];

  const headline = latestMatch 
    ? (latestMatch.homeScore > latestMatch.awayScore 
        ? `${gameState.teamName || 'Clube'} AMASSA O ADVERSÁRIO E VENCE POR ${latestMatch.homeScore} A ${latestMatch.awayScore}!`
        : latestMatch.homeScore === latestMatch.awayScore
        ? `EMPATE MORNO: ${latestMatch.homeScore} A ${latestMatch.awayScore} NO ÚLTIMO JOGO.`
        : `DERROTA AMARGA: ${gameState.teamName || 'Clube'} TROPEÇA E PERDE POR ${latestMatch.awayScore} A ${latestMatch.homeScore}.`)
    : "TEMPORADA ESTÁ PRESTES A COMEÇAR!";

  const subHeadline = latestMatch
    ? (latestMatch.homeScore > latestMatch.awayScore
        ? "Torcida vai à loucura após grande exibição em campo."
        : latestMatch.homeScore === latestMatch.awayScore
        ? "Treinador promete melhorias após jogo sem graça."
        : "Pressão aumenta sobre a comissão técnica após resultado negativo.")
    : "Expectativas altas para o novo campeonato.";

  // Get recent messages to act as interviews
  const recentInterviews = gameState.messages.filter(m => m.sender === 'Entrevista' || m.sender === 'Diretoria' || m.sender === 'Diretoria Executiva').slice(-3).reverse();

  return (
    <div className="p-4 bg-gray-900 h-full overflow-y-auto text-white pb-24 flex justify-center">
      <div className="bg-[#e8dcb8] text-black w-full max-w-lg p-6 shadow-[0_10px_30px_rgba(0,0,0,0.8)] border border-[#c1b594]" style={{ fontFamily: '"Courier New", Courier, monospace' }}>
         <div className="border-b-4 border-black pb-4 text-center mb-6">
            <div className="flex justify-between items-center mb-2 font-bold text-xs">
               <span>Preço: € 1.50</span>
               <span className="flex items-center gap-1"><Newspaper size={14}/> Diário do Futebol</span>
               <span>Edição: Dia {gameState.day}</span>
            </div>
            <h1 className="text-4xl font-black uppercase tracking-tighter" style={{ fontFamily: 'Impact, sans-serif' }}>GAZETA ESPORTIVA</h1>
            <div className="text-sm font-bold uppercase mt-2 border-t border-black pt-1">O Jornal do Torcedor Apaixonado</div>
         </div>
         
         <div className="mb-6">
            <h2 className="text-3xl font-black uppercase leading-tight mb-2">{headline}</h2>
            <h3 className="text-lg font-bold italic text-gray-700 mb-4">{subHeadline}</h3>
            
            <div className="bg-gray-300 w-full h-32 mb-4 flex items-center justify-center border-2 border-dashed border-gray-500">
               <span className="text-gray-500 font-bold uppercase text-xs">[FOTO DO JOGO - ESTILO PIXEL 2D]</span>
            </div>
            
            <p className="text-sm leading-relaxed text-justify columns-2 gap-4">
               Na última rodada, a equipe de {gameState.managerName || 'Nosso treinador'} entrou em campo com a missão de trazer alegria aos torcedores.
               {latestMatch ? ` O placar de ${latestMatch.homeScore}x${latestMatch.awayScore} reflete bem o que foi a partida. A posse de bola foi dividida e a torcida fez a sua parte nas arquibancadas.` : ' A equipe vem treinando forte durante a semana e a expectativa é de estádio lotado.'}
               A diretoria continua trabalhando nos bastidores para garantir que o elenco tenha todas as condições de disputar títulos nesta temporada.
            </p>
         </div>
         
         <div className="border-t-4 border-black pt-4">
            <h3 className="text-2xl font-black uppercase mb-4">Entrevistas & Bastidores</h3>
            {recentInterviews.length > 0 ? (
               <div className="space-y-4">
                  {recentInterviews.map((interview, i) => (
                     <div key={i} className="border border-black p-3 bg-[#dfd3b0]">
                        <div className="font-bold text-sm uppercase mb-1">{interview.sender} - {interview.subject}</div>
                        <div className="text-xs italic">"{interview.body}"</div>
                     </div>
                  ))}
               </div>
            ) : (
               <p className="text-sm">Sem entrevistas recentes. O silêncio prevalece nos corredores do clube.</p>
            )}
         </div>
         
         {recentMatches.length > 1 && (
            <div className="border-t border-black pt-4 mt-6">
               <h4 className="font-bold uppercase text-sm mb-2">Últimos Resultados</h4>
               <ul className="text-xs space-y-1">
                  {recentMatches.slice(1).map((m, i) => (
                     <li key={i}>Partida: {m.homeScore} x {m.awayScore} ({m.homeScore > m.awayScore ? 'V' : m.homeScore === m.awayScore ? 'E' : 'D'})</li>
                  ))}
               </ul>
            </div>
         )}
      </div>
    </div>
  );
};
