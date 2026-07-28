import React, { useState } from 'react';
import { GameState } from '../types';
import { MessageSquare, Heart, Share2, Send } from 'lucide-react';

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
    <div className="p-4 bg-gray-900 h-full flex flex-col text-white overflow-y-auto pb-24">
      <h2 className="text-2xl mb-6 text-yellow-400 font-black uppercase flex items-center gap-2"><MessageSquare size={24}/> Rede Social</h2>
      
      <div className="bg-slate-800 p-4 rounded-xl shadow mb-6 border border-slate-700">
        <h3 className="font-bold mb-2">Escrever Postagem</h3>
        <div className="flex gap-2">
          <input 
            type="text" 
            value={postText}
            onChange={e => setPostText(e.target.value)}
            placeholder="O que você quer dizer à torcida?"
            className="flex-1 bg-slate-900 border border-slate-700 p-2 rounded"
          />
          <button onClick={handlePost} className="bg-blue-600 hover:bg-blue-500 text-white p-2 rounded font-bold px-4 flex items-center gap-2"><Send size={16}/> Postar</button>
        </div>
      </div>

      <div className="flex-1 space-y-4">
        {feed.map(post => (
          <div key={post.id} className="bg-slate-800 p-4 rounded-xl shadow border border-slate-700">
            <div className="flex items-center gap-2 mb-2">
               <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center font-bold text-gray-400">
                 {post.author.charAt(0)}
               </div>
               <div>
                 <div className="font-bold text-white">{post.author}</div>
                 <div className="text-xs text-gray-400">{post.handle}</div>
               </div>
            </div>
            <p className="text-gray-200 mb-4">{post.content}</p>
            <div className="flex items-center gap-4 text-gray-400 text-sm">
               <button className="flex items-center gap-1 hover:text-red-400"><Heart size={16} /> {post.likes}</button>
               <button className="flex items-center gap-1 hover:text-blue-400"><Share2 size={16} /> Compartilhar</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
