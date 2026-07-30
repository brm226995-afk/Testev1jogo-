import React, { useState } from 'react';
import { GameState } from '../types';
import { MessageSquare, Heart, Share2, Send, Sparkles } from 'lucide-react';

export const SocialView = ({ gameState, setGameState }: { gameState: GameState, setGameState: any }) => {
  const [postText, setPostText] = useState('');
  const [feed, setFeed] = useState([
    { id: 1, author: gameState.squad[0]?.name || 'Jogador', handle: '@craque', content: 'Pronto para mais um jogo! Vamos com tudo!', likes: 1204, userLiked: false },
    { id: 2, author: 'Torcida Organizada', handle: '@torcida', content: 'Precisamos melhorar a defesa, treinador...', likes: 450, userLiked: false }
  ]);

  const handlePost = () => {
    if (!postText.trim()) return;
    const reactions = ['A torcida adorou!', 'Alguns torcedores não gostaram...', 'A diretoria observou sua postura.'];
    const reaction = reactions[Math.floor(Math.random() * reactions.length)];
    
    setFeed([{
      id: Date.now(),
      author: gameState.managerName || 'Você',
      handle: '@treinador',
      content: postText,
      likes: Math.floor(Math.random() * 500),
      userLiked: false
    }, ...feed]);
    setPostText('');
    
    alert(`Reação da postagem: ${reaction}`);
  };

  return (
    <div className="p-4 sm:p-6 bg-slate-50 h-full flex flex-col text-slate-900 overflow-y-auto pb-28">
      <div className="flex items-center gap-3 mb-6">
        <span className="p-2.5 bg-sky-100 text-sky-800 rounded-2xl shadow-sm">
          <MessageSquare size={22} />
        </span>
        <div>
          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Rede Social</h2>
          <p className="text-xs text-slate-500 font-medium">Interaja com os torcedores, imprensa e jogadores do clube.</p>
        </div>
      </div>
      
      <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200 mb-6">
        <h3 className="font-black text-sm text-slate-900 uppercase mb-3 flex items-center gap-2">
          <Sparkles size={16} className="text-sky-600" /> Escrever Postagem Oficial
        </h3>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input 
            type="text" 
            value={postText}
            onChange={e => setPostText(e.target.value)}
            placeholder="O que você quer declarar à imprensa e torcida?"
            className="flex-1 bg-slate-50 border border-slate-200 p-3 rounded-2xl text-xs font-bold text-slate-900 placeholder-slate-400 focus:outline-none focus:border-sky-500"
          />
          <button 
            onClick={handlePost} 
            className="bg-sky-600 hover:bg-sky-500 text-white p-3 rounded-2xl font-extrabold text-xs uppercase shadow-md flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            <Send size={15}/> Publicar
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-4">
        {feed.map(post => (
          <div key={post.id} className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200 hover:border-sky-300 transition-all">
            <div className="flex items-center gap-3 mb-3">
               <div className="w-10 h-10 bg-sky-100 text-sky-800 rounded-2xl flex items-center justify-center font-black text-sm">
                 {post.author.charAt(0)}
               </div>
               <div>
                 <div className="font-extrabold text-slate-900 text-sm">{post.author}</div>
                 <div className="text-xs text-slate-400 font-semibold">{post.handle}</div>
               </div>
            </div>
            <p className="text-slate-700 text-sm font-medium mb-4 leading-relaxed">{post.content}</p>
            <div className="flex items-center gap-5 text-slate-500 text-xs font-bold border-t border-slate-100 pt-3">
               <button className="flex items-center gap-1.5 hover:text-rose-600 transition-colors">
                 <Heart size={16} className="text-rose-500" /> {post.likes}
               </button>
               <button className="flex items-center gap-1.5 hover:text-sky-600 transition-colors">
                 <Share2 size={16} className="text-sky-500" /> Compartilhar
               </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
