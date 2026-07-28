import { useState } from 'react';
import { GameState } from '../types';

export const InterviewView = ({ 
  gameState, 
  isPreMatch, 
  opponentName, 
  onComplete 
}: { 
  gameState: GameState, 
  isPreMatch: boolean, 
  opponentName: string, 
  onComplete: () => void 
}) => {
  const [questionIndex, setQuestionIndex] = useState(0);

  const preMatchQuestions = [
    {
      q: `Repórter LS TV: Treinador, como a equipe se preparou para o grande duelo contra o ${opponentName}?`,
      a: [
        "Trabalhamos duro durante a semana, estamos focados.",
        "A equipe está confiante, vamos para cima deles.",
        "Sabemos da dificuldade, mas vamos jogar pelo empate."
      ]
    },
    {
      q: `Repórter LS TV: Qual o ponto forte do ${gameState.teamName} para hoje?`,
      a: [
        "Nossa defesa está muito sólida.",
        "O ataque vai criar muitas chances.",
        "O conjunto é nossa maior força."
      ]
    }
  ];

  const postMatchQuestions = [
    {
      q: `Repórter na Sala de Imprensa: O que achou do resultado da partida de hoje?`,
      a: [
        "Foi um jogo difícil, mas o resultado foi justo.",
        "Merecíamos mais sorte hoje, mas faz parte do futebol.",
        "Estou muito orgulhoso da entrega dos meus jogadores."
      ]
    },
    {
      q: `Repórter na Sala de Imprensa: Como projeta o próximo confronto no campeonato?`,
      a: [
        "Vamos focar na recuperação dos atletas primeiro.",
        "Já estamos pensando no próximo adversário, precisamos de pontos.",
        "A pressão é grande, mas estamos acostumados."
      ]
    }
  ];

  const questions = isPreMatch ? preMatchQuestions : postMatchQuestions;
  const currentQ = questions[questionIndex];

  const handleAnswer = () => {
    if (questionIndex < questions.length - 1) {
      setQuestionIndex(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="p-4 bg-gray-900 h-full overflow-y-auto text-white flex flex-col justify-center">
      <div className="bg-slate-800 p-6 rounded-lg border-2 border-yellow-500 shadow-xl">
        <h2 className="text-xl font-black text-yellow-400 mb-6 uppercase flex items-center gap-2">
          {isPreMatch ? '🎥 Entrevista LS TV (Pré-jogo)' : '🎙️ Sala de Imprensa (Pós-jogo)'}
        </h2>

        <div className="mb-6 p-4 bg-slate-900 rounded border border-slate-700 font-medium italic text-lg">
          "{currentQ.q}"
        </div>

        <div className="flex flex-col gap-3">
          {currentQ.a.map((answer, i) => (
            <button 
              key={i}
              onClick={handleAnswer}
              className="bg-green-800 hover:bg-green-600 border border-green-500 text-left p-3 rounded font-bold shadow-md transition-colors"
            >
              {answer}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
