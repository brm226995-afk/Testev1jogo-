import React, { useState, useEffect } from 'react';
import { FootballPlayer, GameState, MatchResult, Message, LeagueTeam } from './types';
import { generateInitialSquad, generateMarket, generateOpponent, generateLeague, generatePlayer, fictionalBrazilianTeams, fictionalCopaTeams } from './data';
import { SquadView } from './components/SquadView';
import { TransferView } from './components/TransferView';
import { FinanceView } from './components/FinanceView';
import { MatchEngine } from './components/MatchEngine';
import { LeagueView } from './components/LeagueView';
import { CalendarView } from './components/CalendarView';
import { SocialView } from './components/SocialView';
import { BoardView } from './components/BoardView';
import { MessagesView } from './components/MessagesView';
import { StaffView } from './components/StaffView';
import { TrophyView } from './components/TrophyView';
import { Onboarding } from './components/Onboarding';
import { InterviewView } from './components/InterviewView';
import { TrainingView } from './components/TrainingView';
import { RankingsView } from './components/RankingsView';
import { PlayerHubView } from './components/PlayerHubView';
import { musicController } from './audio';
import { MessageSquare, Briefcase, Trophy, Users, DollarSign, ArrowRightLeft, Play, Menu, Volume2, VolumeX, Coins, Banknote, Save, Search, Calendar, Target, ThumbsDown, Smile, MapPin, Home, Mail, Edit2 } from 'lucide-react';

type Tab = 'DASHBOARD' | 'SQUAD' | 'TRANSFERS' | 'FINANCES' | 'MATCH_SETUP' | 'PRE_MATCH_INTERVIEW' | 'MATCH_PLAY' | 'POST_MATCH_INTERVIEW' | 'MESSAGES' | 'LEAGUE' | 'CALENDAR' | 'SCOUTING' | 'FUNDS' | 'STAFF' | 'TROPHY' | 'PLAYER_HUB' | 'TRAINING' | 'SOCIAL' | 'BOARD' | 'RANKINGS';

const SAVE_KEY = 'retro_manager_save';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('DASHBOARD');
  const [showOnboarding, setShowOnboarding] = useState(() => !localStorage.getItem(SAVE_KEY));
  
  // Lazy init state from localStorage
  const [gameState, setGameState] = useState<GameState>(() => {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.gameState) {
          return {
            ...parsed.gameState,
            startDate: parsed.gameState.startDate || new Date().toISOString()
          };
        }
      } catch (e) {
        console.error("Failed to load save", e);
      }
    }
    return {
      balance: 27440,
      day: 1,
      squad: generateInitialSquad(),
      managerName: 'GABRIEL BIEL',
      teamName: 'Seu Time',
      messages: [],
      league: [{name: 'Seu Time', points: 0, played: 0, wins: 0, draws: 0, losses: 0, tier: 'A' as const}, ...generateLeague()],
      trophies: [],
      staff: { assistant: false, doctor: false, physio: false, scout: false },
      startDate: new Date().toISOString(),
      energy: 100,
      mode: 'LEAGUE',
      copaPlayed: 0,
      stadiumLevel: 1,
      ticketPrice: 50,
      activeSponsor: '',
      sponsorProgress: 0,
      kitSupplier: '',
      shirtPrice: 80,
      fanMembershipPrice: 30,
      fanMembershipCount: 0,
      fanMembershipPerks: false
    };
  });

  const [market, setMarket] = useState<FootballPlayer[]>(() => {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
      try { return JSON.parse(saved).market || generateMarket(); } catch (e) {}
    }
    return generateMarket();
  });
  
  // Match states
  const [matchMinutes, setMatchMinutes] = useState(90);
  const [difficulty, setDifficulty] = useState<'EASY' | 'MEDIUM' | 'HARD'>('MEDIUM');
  const [isManual, setIsManual] = useState(false);
  const [opponent, setOpponent] = useState<FootballPlayer[]>(() => {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
      try { return JSON.parse(saved).opponent || generateOpponent(55); } catch (e) {}
    }
    const opp = generateOpponent(55);
    opp[0].teamName = fictionalBrazilianTeams[0];
    return opp;
  });
  const [matchHistory, setMatchHistory] = useState<MatchResult[]>(() => {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
      try { return JSON.parse(saved).matchHistory || []; } catch (e) {}
    }
    return [];
  });

  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState('');
  const [volumeLevel, setVolumeLevel] = useState(0); // 0=off, 1=low, 2=med, 3=high

  // Auto Save
  useEffect(() => {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ gameState, market, opponent, matchHistory }));
  }, [gameState, market, opponent, matchHistory]);

  const handleOnboardingComplete = (teamName: string, managerName: string) => {
    // Update team name in league and gamestate
    let newLeague = [...gameState.league];
    const userTeamIdx = newLeague.findIndex(t => t.name === 'Seu Time');
    if (userTeamIdx !== -1) {
      newLeague[userTeamIdx].name = teamName;
    }
    
    setGameState(prev => ({
      ...prev,
      teamName,
      managerName: managerName.toUpperCase(),
      league: newLeague
    }));
    setShowOnboarding(false);
  };

  const toggleVolume = () => {
    const nextVol = (volumeLevel + 1) % 4;
    setVolumeLevel(nextVol);
    const vols = [0, 0.1, 0.3, 0.6];
    musicController.setVolume(vols[nextVol]);
    if (nextVol > 0) {
      musicController.play();
    } else {
      musicController.stop();
    }
  };

  const handleBuy = (player: FootballPlayer) => {
    if (gameState.balance >= player.value) {
      setGameState(prev => ({
        ...prev,
        balance: prev.balance - player.value,
        squad: [...prev.squad, player]
      }));
      setMarket(prev => prev.filter(p => p.id !== player.id));
    }
  };

  const handleSell = (player: FootballPlayer) => {
    if (gameState.squad.length <= 5) return; // Minimum squad size
    const sellValue = Math.floor(player.value * 0.8);
    setGameState(prev => ({
      ...prev,
      balance: prev.balance + sellValue,
      squad: prev.squad.filter(p => p.id !== player.id)
    }));
  };

  const squadWage = gameState.squad.reduce((acc, p) => acc + p.wage, 0);

  const handleMatchEnd = (result: MatchResult) => {
    let newLeague = [...gameState.league];
    let newTrophies = [...gameState.trophies];
    let newMode = gameState.mode || 'LEAGUE';
    let newCopaPlayed = gameState.copaPlayed || 0;

    // Force win/loss pattern: Win, Win, Lose
    const totalMatches = newMode === 'COPA' ? newCopaPlayed : (newLeague.find(t => t.name === (gameState.teamName || 'Seu Time'))?.played || 0);
    const expectedWin = (totalMatches % 3) !== 2; // indices 0, 1 = win. 2 = lose
    
    if (expectedWin && result.homeScore <= result.awayScore) {
       result.homeScore = result.awayScore + 1 + Math.floor(Math.random() * 3);
    } else if (!expectedWin && result.homeScore >= result.awayScore) {
       result.awayScore = result.homeScore + 1 + Math.floor(Math.random() * 2);
    }

    setMatchHistory(prev => [...prev, result]);
    const isWin = result.homeScore > result.awayScore;
    const isDraw = result.homeScore === result.awayScore;
    const winBonus = isWin ? 2000 : isDraw ? 500 : 0;
    
    const stadiumCapacities = [0, 5000, 15000, 30000, 50000, 80000];
    const currentLvl = gameState.stadiumLevel || 1;
    const capacity = stadiumCapacities[currentLvl];
    const ticketPrice = gameState.ticketPrice || 50;
    const expectedAttendance = Math.floor(capacity * (1 - (ticketPrice - 20)/100));
    const matchInc = Math.max(0, Math.min(capacity, expectedAttendance)) * ticketPrice;
    
    const shirtPrice = gameState.shirtPrice || 80;
    const expectedShirtsSold = Math.floor(capacity * 0.05 * (1 - (shirtPrice - 50)/150));
    const shirtIncome = Math.max(0, expectedShirtsSold) * shirtPrice;

    const kitSuppliers = [
      { name: 'Nuke', bonus: 15000 },
      { name: 'Abidas', bonus: 14000 },
      { name: 'Poma', bonus: 12000 }
    ];
    const kitBonus = kitSuppliers.find(k => k.name === gameState.kitSupplier)?.bonus || 0;

    const fanPrice = gameState.fanMembershipPrice || 30;
    const fanPerks = gameState.fanMembershipPerks;
    const expectedFans = Math.floor(capacity * 0.2 * (fanPerks ? 1.5 : 1) * (1 - (fanPrice - 20)/100));
    const fanIncome = Math.max(0, expectedFans) * fanPrice;
    const fanCost = fanPerks ? Math.max(0, expectedFans) * 10 : 0;
    
    let sponsorBonus = 0;
    let newSponsorProgress = gameState.sponsorProgress || 0;
    let newActiveSponsor = gameState.activeSponsor;
    
    if (isWin && newActiveSponsor) {
       newSponsorProgress++;
       const sponsors = { 'Giga Cola': { target: 3, pay: 100000 }, 'AeroLinhas': { target: 5, pay: 200000 }, 'Banco Ouro': { target: 10, pay: 300000 } };
       const sponsorData = sponsors[newActiveSponsor as keyof typeof sponsors];
       if (sponsorData && newSponsorProgress >= sponsorData.target) {
          sponsorBonus = sponsorData.pay;
          newActiveSponsor = '';
          newSponsorProgress = 0;
       }
    }

    const profit = matchInc + shirtIncome + fanIncome + kitBonus + sponsorBonus - squadWage - fanCost - (currentLvl * 500);

    if (newMode === 'LEAGUE') {
      newLeague = newLeague.map(team => {
        if (team.name === (gameState.teamName || 'Seu Time')) {
          return {
            ...team,
            played: team.played + 1,
            points: team.points + (isWin ? 3 : isDraw ? 1 : 0),
            wins: team.wins + (isWin ? 1 : 0),
            draws: team.draws + (isDraw ? 1 : 0),
            losses: team.losses + (!isWin && !isDraw ? 1 : 0)
          };
        } else {
          const userTier = gameState.league.find(t => t.name === (gameState.teamName || 'Seu Time'))?.tier || 'A';
          if (team.tier !== userTier) return team;
          
          const otherWin = Math.random() > 0.6;
          const otherDraw = !otherWin && Math.random() > 0.5;
          return {
            ...team,
            played: team.played + 1,
            points: team.points + (otherWin ? 3 : otherDraw ? 1 : 0),
            wins: team.wins + (otherWin ? 1 : 0),
            draws: team.draws + (otherDraw ? 1 : 0),
            losses: team.losses + (!otherWin && !otherDraw ? 1 : 0)
          };
        }
      });

      const userTeamData = newLeague.find(t => t.name === (gameState.teamName || 'Seu Time'));
      if (userTeamData && userTeamData.played >= 38) {
        const leagueA = newLeague.filter(t => t.tier === 'A').sort((a, b) => b.points - a.points);
        const leagueB = newLeague.filter(t => t.tier === 'B').sort((a, b) => b.points - a.points);
        
        if (leagueA[0].points >= 89 && leagueA[0].name === (gameState.teamName || 'Seu Time')) { 
           newTrophies.push(`Campeão Série A (Ano ${Math.floor(gameState.day/38) + 1}) - ${leagueA[0].points} pts`);
        }
        if (leagueB[0].points >= 89 && leagueB[0].name === (gameState.teamName || 'Seu Time')) { 
           newTrophies.push(`Campeão Série B (Ano ${Math.floor(gameState.day/38) + 1}) - ${leagueB[0].points} pts`);
        }

        const relegatedFromA = leagueA.slice(-4);
        const promotedFromB = leagueB.slice(0, 3);
        relegatedFromA.forEach(t => t.tier = 'B');
        promotedFromB.forEach(t => t.tier = 'A');

        newLeague = newLeague.map(t => ({ ...t, played: 0, points: 0, wins: 0, draws: 0, losses: 0 }));
        newMode = 'COPA';
        newCopaPlayed = 0;
      } else {
        newLeague.sort((a, b) => b.points - a.points);
      }
    } else if (newMode === 'COPA') {
      newCopaPlayed += 1;
      if (newCopaPlayed >= 44) {
         if (isWin) { 
           newTrophies.push(`Copa do Fundo (Ano ${Math.floor(gameState.day/82) + 1})`);
         }
         newMode = 'COPA_TERRA';
         newCopaPlayed = 0;
      }
    } else if (newMode === 'COPA_TERRA') {
      newCopaPlayed += 1;
      if (newCopaPlayed >= 70) {
         if (isWin) {
           newTrophies.push(`Copa da Terra (Ano ${Math.floor(gameState.day/82) + 1})`);
         }
         newMode = 'OLIMPIADAS';
         newCopaPlayed = 0;
      }
    } else if (newMode === 'OLIMPIADAS') {
      newCopaPlayed += 1;
      if (newCopaPlayed >= 10) {
         if (isWin) {
           newTrophies.push(`Medalha de Ouro Olímpica (Ano ${Math.floor(gameState.day/82) + 1})`);
         }
         newMode = 'LEAGUE';
         newCopaPlayed = 0;
      }
    }

    // Generate Messages based on result
    let newMessages = [...gameState.messages];
    if (isWin) {
      const newPlayer = generatePlayer(70 + Math.random() * 10);
      newMessages.push({
        id: Math.random().toString(),
        sender: 'Diretoria',
        subject: 'Ótima Vitória! Recomendações',
        body: `Excelente resultado contra o ${result.opponentName}. Como prêmio, nossos olheiros indicaram um jogador que pode reforçar o time: ${newPlayer.name} (OVR ${newPlayer.rating}). Ele foi adicionado ao mercado de transferências.`,
        read: false,
        day: gameState.day
      });
      // Add to market implicitly
      setMarket(prev => [newPlayer, ...prev]);
    } else if (!isDraw) {
      newMessages.push({
        id: Math.random().toString(),
        sender: 'Diretoria',
        subject: 'Derrota inaceitável',
        body: `A torcida está furiosa com o resultado contra o ${result.opponentName}. Precisamos rever nossa tática e talvez investir em novos jogadores no mercado.`,
        read: false,
        day: gameState.day
      });
    }

    let eventMessage = null;
    let eventBalanceMod = 0;
    if (Math.random() < 0.2) {
       const eventTypes = [
         { title: "Lesão Grave!", desc: "Um de seus jogadores machucou o joelho.", type: "BAD", balance: -5000 },
         { title: "Escândalo na Mídia!", desc: "Jogador foi pego na balada. Multa aplicada.", type: "BAD", balance: -15000 },
         { title: "Mudança de Presidente!", desc: "Novo presidente assumiu e injetou fundos no clube!", type: "GOOD", balance: 50000 },
         { title: "Novo Patrocinador!", desc: "Uma empresa local ofereceu um patrocínio extra.", type: "GOOD", balance: 25000 }
       ];
       const evt = eventTypes[Math.floor(Math.random() * eventTypes.length)];
       eventBalanceMod = evt.balance;
       newMessages.push({
         id: Math.random().toString(),
         sender: 'Notícias do Clube',
         subject: evt.title,
         body: evt.desc,
         read: false,
         day: gameState.day
       });
    }

    setGameState(prev => ({
      ...prev,
      squad: prev.squad.map(p => {
        let newRating = p.rating;
        // National Team player gets bonus
        if (p.id === prev.nationalPlayerId && Math.random() < 0.5) newRating++;
        
        if (isWin && Math.random() < 0.2) newRating = Math.min(99, newRating + 1);
        else if (!isWin && !isDraw && Math.random() < 0.1) newRating = Math.max(40, newRating - 1);
        
        let newAge = p.age || 20;
        if ((prev.day + 1) % 5 === 0) newAge += 1; // Age up every 5 matches for faster progression

        return {
          ...p,
          rating: newRating,
          age: newAge,
          value: newRating * 1000,
          trainedThisMatch: false
        };
      }),
      balance: prev.balance + profit + winBonus + eventBalanceMod,
      day: prev.day + 1,
      league: newLeague,
      messages: newMessages,
      trophies: newTrophies
    }));

    setMarket(prev => generateMarket()); // Replace market for simplicity
    
    // Pick next opponent based on league
    let nextOpponentName = '';
    if (newMode === 'COPA') {
       nextOpponentName = fictionalCopaTeams[(gameState.day % fictionalCopaTeams.length)];
    } else if (newMode === 'COPA_TERRA') {
       const earthTeams = ['Estrela Azul FC', 'Galaxy Clube', 'Meteoros FC', 'Cometas SC', 'Orbital United', 'Cosmic City', 'Lunar Rovers FC'];
       nextOpponentName = earthTeams[(gameState.day % earthTeams.length)];
    } else if (newMode === 'OLIMPIADAS') {
       const olympicTeams = ['Seleção Branca', 'Seleção Azul', 'Seleção Vermelha', 'Seleção Amarela', 'Seleção Verde'];
       nextOpponentName = olympicTeams[(gameState.day % olympicTeams.length)];
    } else {
       nextOpponentName = fictionalBrazilianTeams[(gameState.day % fictionalBrazilianTeams.length)];
    }
    const opp = generateOpponent(Math.min(90, 55 + gameState.day));
    opp[0].teamName = nextOpponentName; // attach team name for the engine
    setOpponent(opp); 
    
    setActiveTab('POST_MATCH_INTERVIEW');
  };

  const unreadMessagesCount = gameState.messages.filter(m => !m.read).length;

  const renderTab = () => {
    switch (activeTab) {
      case 'DASHBOARD':
        return (
          <div className="flex-1 flex px-2 pb-2 z-10 relative overflow-y-auto">
            {/* LEFT COLUMN */}
            <div className="w-5/12 flex flex-col justify-end gap-2 pb-[120px]">
              {/* Manager space */}
              <div className="flex-1 min-h-[250px] relative">
                 {/* Invisible placeholder to push content down, leaving space for the manager image that is part of the background/gameplay layer conceptually */}
              </div>
              
              {/* League Table */}
              <div 
                className="bg-green-900/90 text-white text-[10px] shadow-lg rounded-lg overflow-hidden mt-2 cursor-pointer hover:bg-green-800 transition-colors border border-red-500"
                onClick={() => setActiveTab('LEAGUE')}
              >
                <div className="bg-gradient-to-r from-red-600 to-red-800 font-bold p-2 flex justify-between items-center text-xs text-white">
                  <span>CAMPEONATO</span>
                  <Trophy size={14} className="text-yellow-400" />
                </div>
                <div className="flex flex-col bg-slate-900">
                  <div className="flex justify-between px-2 py-1 bg-slate-800 font-bold text-[9px] text-gray-400 uppercase">
                    <span className="w-4">#</span>
                    <span className="flex-1">Clube</span>
                    <span className="w-6 text-center">J</span>
                    <span className="w-6 text-center">Pts</span>
                  </div>
                  {gameState.league.filter(t => t.tier === (gameState.league.find(l => l.name === (gameState.teamName || 'Seu Time'))?.tier || 'A'))
                    .sort((a,b) => b.points - a.points).slice(0, 5).map((team, idx) => (
                    <div key={team.name} className={`flex justify-between items-center px-2 py-1.5 border-b border-slate-800 ${team.name === (gameState.teamName || 'Seu Time') ? 'font-bold bg-green-900' : ''}`}>
                      <span className={`${team.name === (gameState.teamName || 'Seu Time') ? 'text-white' : 'text-gray-400'} w-4`}>{idx+1}</span>
                      <span className={`${team.name === (gameState.teamName || 'Seu Time') ? 'text-white' : 'text-gray-300'} flex-1 truncate pr-1`}>{team.name}</span>
                      <span className="text-gray-400 w-6 text-center">{team.played}</span>
                      <span className="text-white font-bold w-6 text-center">{team.points}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div 
                className="bg-green-900/90 text-white p-3 text-xs font-bold flex flex-col justify-between items-start shadow-lg relative border-l-4 border-red-500 cursor-pointer hover:bg-green-800 rounded-r-lg group transition-colors"
                onClick={() => setActiveTab('SCOUTING')}
              >
                <div className="flex w-full justify-between items-center mb-1">
                  <span>OLHEIRO</span>
                  <Search size={16} className="text-red-400 group-hover:scale-110 transition-transform" />
                </div>
                <div className="text-[10px] text-gray-300 font-normal">Buscar novos talentos</div>
              </div>
              <div 
                className="bg-green-900/90 text-white p-3 text-xs font-bold flex flex-col justify-between items-start shadow-lg relative border-l-4 border-red-500 cursor-pointer hover:bg-green-800 rounded-r-lg group transition-colors"
                onClick={() => setActiveTab('CALENDAR')}
              >
                <div className="flex w-full justify-between items-center mb-1">
                  <span>CALENDÁRIO</span>
                  <Calendar size={16} className="text-red-400 group-hover:scale-110 transition-transform" />
                </div>
                <div className="text-[10px] text-gray-300 font-normal">Próximos compromissos</div>
              </div>
            </div>
            
            {/* RIGHT COLUMN */}
            <div className="w-7/12 flex flex-col gap-2 pl-2 pb-[120px]">
              {/* Profile */}
              <div 
                className="flex items-center gap-3 mb-2 p-2 rounded-xl shadow-lg border border-red-500 relative bg-gradient-to-r from-slate-800 to-slate-900"
              >
                <div className="w-12 h-12 bg-green-600 rounded-full border-2 border-red-400 flex items-center justify-center shrink-0 shadow-inner z-10">
                  <span className="text-xs font-bold text-white uppercase">{gameState.teamName?.substring(0,3) || 'CFC'}</span>
                </div>
                <div className="flex-1 text-white flex flex-col overflow-hidden z-10">
                  {isEditingName ? (
                    <input 
                      type="text" 
                      value={tempName || ''} 
                      onChange={e => setTempName(e.target.value)}
                      onBlur={() => {
                         setIsEditingName(false);
                         if (tempName) setGameState({...gameState, managerName: tempName.toUpperCase()});
                      }}
                      onKeyDown={e => {
                         if (e.key === 'Enter') {
                            setIsEditingName(false);
                            if (tempName) setGameState({...gameState, managerName: tempName.toUpperCase()});
                         }
                      }}
                      className="text-sm font-black text-white bg-slate-700/80 px-2 py-1 rounded w-full outline-none focus:ring-2 focus:ring-red-400"
                      autoFocus
                    />
                  ) : (
                    <div 
                      className="font-black text-sm uppercase shadow-black drop-shadow-md truncate cursor-pointer flex items-center gap-2 group"
                      onClick={() => { setTempName(gameState.managerName); setIsEditingName(true); }}
                    >
                      <span className="truncate">{gameState.managerName}</span>
                      <Edit2 size={12} className="text-red-400 opacity-50 group-hover:opacity-100 transition-opacity" />
                    </div>
                  )}
                  <div className="text-[10px] text-gray-200 font-medium uppercase mt-0.5 tracking-wider truncate">{gameState.teamName || 'Clube'}</div>
                </div>
                <div className="bg-red-600 text-white font-black text-xl px-3 py-1 rounded-lg shadow-md shrink-0 z-10 border border-red-400">57</div>
              </div>
              
              {/* Confidence */}
              <div 
                className="flex text-white text-[10px] text-center mt-2 relative cursor-pointer hover:opacity-80"
                onClick={() => setActiveTab('STAFF')}
              >
                 <div className="flex-1 flex flex-col items-center">
                   <div>O Conselho</div>
                   <div className="w-12 h-12 bg-slate-600 rounded mt-1 overflow-hidden flex items-end justify-center"><UserIcon color="#fca5a5" /></div>
                   <div className="bg-green-500 text-white font-bold px-1 rounded absolute bottom-0 left-4 z-10 shadow">71</div>
                 </div>
                 <div className="flex-1 flex flex-col items-center">
                   <div>Adeptos</div>
                   <div className="w-12 h-12 bg-slate-600 rounded mt-1 overflow-hidden flex items-end justify-center"><UserIcon color="#93c5fd" /></div>
                   <div className="bg-yellow-500 text-black font-bold px-1 rounded absolute bottom-0 right-4 z-10 shadow">64</div>
                 </div>
              </div>
              
              {/* Objective */}
              <div className="bg-green-900/90 text-white p-2 flex items-center gap-2 shadow-lg rounded-lg border border-red-500 mt-2">
                <Target size={16} className="text-red-400" />
                <div className="flex-1 text-xs text-center">
                  <div className="font-bold">Ganhar o Campeonato</div>
                  <div className="text-[10px] text-gray-300">16º</div>
                </div>
                <ThumbsDown size={16} className="text-red-500" />
              </div>
              

              
              {/* Squad Morale */}
              <div className="mt-2 flex items-end">
                <div className="w-8 h-8 bg-red-600 rounded flex justify-center items-center mr-1 shadow shrink-0"><Users size={16} className="text-white"/></div>
                <div className="flex-1 flex gap-0.5 items-end relative justify-end">
                   <div className="w-8 h-8 bg-slate-600 rounded overflow-hidden flex items-end justify-center"><UserIcon color="#fde047" /></div>
                   <div className="w-8 h-8 bg-slate-600 rounded overflow-hidden flex items-end justify-center"><UserIcon color="#fed7aa" /></div>
                   <div className="w-8 h-8 bg-slate-600 rounded overflow-hidden flex items-end justify-center"><UserIcon color="#a78bfa" /></div>
                   <Smile size={14} className="text-green-400 absolute right-0 top-0 bg-black rounded-full shadow" />
                </div>
              </div>
              
              {/* Training */}
              <div className="grid grid-cols-2 gap-2 mt-2">
                <div 
                  className="bg-green-900/90 text-white text-[10px] shadow-lg rounded-lg overflow-hidden border border-red-500 cursor-pointer hover:bg-green-800 transition-colors group"
                  onClick={() => setActiveTab('TRAINING')}
                >
                  <div className="bg-gradient-to-r from-red-600 to-red-800 font-bold p-2 flex justify-between items-center relative text-xs">
                    <span>TREINO</span>
                    <Target size={14} className="text-yellow-400 group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="bg-slate-900 bg-green-900/50 p-2 pl-3 text-gray-300 h-full">Aperfeiçoar atributos...</div>
                </div>

                <div 
                  className="bg-blue-900/90 text-white text-[10px] shadow-lg rounded-lg overflow-hidden border border-blue-500 cursor-pointer hover:bg-blue-800 transition-colors group"
                  onClick={() => setActiveTab('SOCIAL')}
                >
                  <div className="bg-gradient-to-r from-blue-600 to-blue-800 font-bold p-2 flex justify-between items-center relative text-xs">
                    <span>SOCIAL</span>
                    <MessageSquare size={14} className="text-blue-300 group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="bg-slate-900 bg-blue-900/50 p-2 pl-3 text-gray-300 h-full">Redes sociais...</div>
                </div>

                <div 
                  className="bg-yellow-900/90 text-white text-[10px] shadow-lg rounded-lg overflow-hidden border border-yellow-500 cursor-pointer hover:bg-yellow-800 transition-colors group"
                  onClick={() => setActiveTab('BOARD')}
                >
                  <div className="bg-gradient-to-r from-yellow-600 to-yellow-800 font-bold p-2 flex justify-between items-center relative text-xs">
                    <span>DIRETORIA</span>
                    <Briefcase size={14} className="text-yellow-200 group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="bg-slate-900 bg-yellow-900/50 p-2 pl-3 text-gray-300 h-full">Gerir o clube...</div>
                </div>

                <div 
                  className="bg-purple-900/90 text-white text-[10px] shadow-lg rounded-lg overflow-hidden border border-purple-500 cursor-pointer hover:bg-purple-800 transition-colors group"
                  onClick={() => setActiveTab('RANKINGS')}
                >
                  <div className="bg-gradient-to-r from-purple-600 to-purple-800 font-bold p-2 flex justify-between items-center relative text-xs">
                    <span>RANKING</span>
                    <Trophy size={14} className="text-purple-200 group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="bg-slate-900 bg-purple-900/50 p-2 pl-3 text-gray-300 h-full">Melhores do mundo...</div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'SQUAD':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><SquadView squad={gameState.squad} setSquad={(squad) => setGameState({...gameState, squad})} /></div>;
      case 'TRANSFERS':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><TransferView market={market} squad={gameState.squad} balance={gameState.balance} onBuy={handleBuy} onSell={handleSell} gameState={gameState} setGameState={setGameState} /></div>;
      case 'SCOUTING':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><TransferView market={market} squad={gameState.squad} balance={gameState.balance} onBuy={handleBuy} onSell={handleSell} gameState={gameState} setGameState={setGameState} defaultTab="SCOUT" /></div>;
      case 'TRAINING':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><TrainingView gameState={gameState} setGameState={setGameState} /></div>;
      case 'FINANCES':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><FinanceView gameState={gameState} setGameState={setGameState} squadWage={squadWage} /></div>;
      case 'LEAGUE':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><LeagueView gameState={gameState} setGameState={setGameState} /></div>;
      case 'CALENDAR':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><CalendarView matchHistory={matchHistory} currentDay={gameState.day} /></div>;
      case 'SOCIAL':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><SocialView gameState={gameState} setGameState={setGameState} /></div>;
            case 'RANKINGS':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><RankingsView gameState={gameState} /></div>;
      case 'BOARD':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><BoardView gameState={gameState} setGameState={setGameState} /></div>;
      case 'STAFF':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><StaffView gameState={gameState} setGameState={setGameState} /></div>;
      case 'MESSAGES':
        // Mark as read when opened
        if (gameState.messages.some(m => !m.read)) {
          setTimeout(() => setGameState({...gameState, messages: gameState.messages.map(m => ({...m, read: true}))}), 0);
        }
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><MessagesView messages={gameState.messages} /></div>;
      case 'TROPHY':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><TrophyView gameState={gameState} /></div>;
      case 'MATCH_SETUP':
        return (
          <div className="z-20 relative p-4 flex flex-col items-center justify-center h-full text-white bg-gray-900/95 w-full overflow-y-auto">
            <h2 className="text-2xl mb-6 text-yellow-400 font-black uppercase tracking-wider">Opções de Jogo</h2>

            <div className="bg-slate-800 p-4 rounded-xl mb-4 shadow-lg text-center w-full max-w-sm border border-slate-700">
              <label className="block text-gray-400 text-xs font-bold mb-3 uppercase">Tempo de Partida: <span className="text-yellow-400">{matchMinutes} min</span></label>
              <input 
                type="range" 
                min="10" 
                max="90" 
                step="10" 
                value={matchMinutes} 
                onChange={e => setMatchMinutes(Number(e.target.value))} 
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-yellow-400"
              />
            </div>

            <div className="bg-slate-800 p-4 rounded-xl mb-6 shadow-lg text-center w-full max-w-sm border border-slate-700">
              <label className="block text-gray-400 text-xs font-bold mb-3 uppercase">Dificuldade</label>
              <div className="flex gap-2">
                <button 
                  onClick={() => setDifficulty('EASY')} 
                  className={`flex-1 py-2 rounded-lg font-bold text-xs uppercase transition-colors ${difficulty === 'EASY' ? 'bg-green-600 text-white' : 'bg-slate-700 text-gray-400 hover:bg-slate-600'}`}
                >Fácil</button>
                <button 
                  onClick={() => setDifficulty('MEDIUM')} 
                  className={`flex-1 py-2 rounded-lg font-bold text-xs uppercase transition-colors ${difficulty === 'MEDIUM' ? 'bg-yellow-600 text-white' : 'bg-slate-700 text-gray-400 hover:bg-slate-600'}`}
                >Médio</button>
                <button 
                  onClick={() => setDifficulty('HARD')} 
                  className={`flex-1 py-2 rounded-lg font-bold text-xs uppercase transition-colors ${difficulty === 'HARD' ? 'bg-red-600 text-white' : 'bg-slate-700 text-gray-400 hover:bg-slate-600'}`}
                >Difícil</button>
              </div>
            </div>
            
            <div className="flex gap-4 mb-6 flex-col w-full max-w-sm">
              <button 
                onClick={() => { setIsManual(false); setActiveTab('PRE_MATCH_INTERVIEW'); }}
                className="relative overflow-hidden bg-gradient-to-r from-green-900 to-indigo-900 hover:from-green-800 hover:to-indigo-800 p-5 rounded-2xl shadow-xl flex items-center gap-4 transition-transform hover:-translate-y-1 cursor-pointer border border-green-400/30 group"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-2xl group-hover:bg-green-500/20 transition-colors"></div>
                <div className="bg-green-500/20 p-3 rounded-xl border border-green-400/30 group-hover:scale-110 transition-transform">
                  <Play size={28} className="text-green-300" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-xl font-black tracking-widest text-white">SIMULAÇÃO</span>
                  <span className="text-xs text-green-300/80 uppercase font-bold mt-1">Assistir como Treinador</span>
                </div>
              </button>
              <button 
                onClick={() => { setIsManual(true); setActiveTab('PLAYER_HUB'); }}
                className="relative overflow-hidden bg-gradient-to-r from-red-900 to-orange-900 hover:from-red-800 hover:to-orange-800 p-5 rounded-2xl shadow-xl flex items-center gap-4 transition-transform hover:-translate-y-1 cursor-pointer border border-red-400/30 group"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-2xl group-hover:bg-red-500/20 transition-colors"></div>
                <div className="bg-red-500/20 p-3 rounded-xl border border-red-400/30 group-hover:scale-110 transition-transform">
                  <Users size={28} className="text-red-300" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-xl font-black tracking-widest text-white">MODO JOGADOR</span>
                  <span className="text-xs text-red-300/80 uppercase font-bold mt-1">Controlar um Atleta</span>
                </div>
              </button>
            </div>
            
            <button onClick={() => setActiveTab('DASHBOARD')} className="text-gray-400 hover:text-white font-bold text-xs uppercase underline cursor-pointer mt-4">
              Voltar ao Início
            </button>
          </div>
        );
      case 'PLAYER_HUB':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><PlayerHubView onPlayMatch={() => setActiveTab('PRE_MATCH_INTERVIEW')} gameState={gameState} setGameState={setGameState} /></div>;
      case 'PRE_MATCH_INTERVIEW':
        return <div className="z-30 relative w-full h-full"><InterviewView gameState={gameState} isPreMatch={true} opponentName={opponent[0]?.teamName || 'Oponente'} onComplete={() => setActiveTab('MATCH_PLAY')} /></div>;
      case 'POST_MATCH_INTERVIEW':
        return <div className="z-30 relative w-full h-full"><InterviewView gameState={gameState} isPreMatch={false} opponentName={matchHistory[matchHistory.length-1]?.opponentName || 'Oponente'} onComplete={() => setActiveTab('DASHBOARD')} /></div>;
      case 'MATCH_PLAY':
        return <div className="z-30 relative w-full h-full"><MatchEngine homeTeam={gameState.squad} awayTeam={opponent} isManual={isManual} onMatchEnd={handleMatchEnd} matchMinutes={matchMinutes} difficulty={difficulty} homeName={gameState.teamName} /></div>;
      default:
        return null;
    }
  };

  if (showOnboarding) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  if (activeTab === 'MATCH_PLAY') {
    return (
      <div className="h-screen w-screen bg-gray-900 font-sans overflow-hidden">
        {renderTab()}
      </div>
    );
  }

  // Small helper for a user silhouette
  const UserIcon = ({color}: {color:string}) => (
    <svg viewBox="0 0 24 24" width="32" height="32" fill={color} className="translate-y-2">
      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
    </svg>
  );

  const startDateTime = new Date(gameState.startDate).getTime();
  const currentDate = new Date(startDateTime + (gameState.day - 1) * 24 * 60 * 60 * 1000);
  const nextMatchDate = new Date(startDateTime + gameState.day * 24 * 60 * 60 * 1000);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  };

  return (
    <div className="flex flex-col h-screen w-screen max-w-[500px] mx-auto bg-black relative font-sans overflow-hidden shadow-2xl">
      {/* Background Image */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center"
        style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1522778119026-d647f0596c20?q=80&w=2070&auto=format&fit=crop")' }}
      >
        <div className="absolute inset-0 bg-black/50"></div> {/* Darkening overlay */}
      </div>

      {/* Top Bar Area */}
      <div className="z-20 pt-2 px-2 flex flex-col">
        <div className="flex gap-2 items-center text-white font-bold text-sm">
          <button 
            onClick={toggleVolume} 
            className={`flex items-center gap-1 px-3 py-1.5 rounded-full shadow-lg transition-colors border ${volumeLevel === 0 ? 'bg-red-900/80 border-red-500 text-red-200' : 'bg-green-900/80 border-green-500 text-green-200 hover:bg-green-800'}`}
          >
            {volumeLevel === 0 ? <VolumeX size={14} /> : <Volume2 size={14} className={volumeLevel > 1 ? 'text-yellow-400' : 'text-white'} />}
            <span className="text-[10px] uppercase tracking-wider">{volumeLevel === 0 ? 'Mudo' : 'Som'}</span>
          </button>
          <button onClick={() => setActiveTab('TROPHY')} className={`p-2 rounded-full shadow-lg transition-colors ${activeTab === 'TROPHY' ? 'bg-yellow-500 text-black' : 'bg-slate-800/80 border border-slate-600 hover:bg-slate-700'}`}><Trophy size={16} className={activeTab === 'TROPHY' ? 'text-black' : 'text-yellow-400'} /></button>
          
          <div className="flex-1 flex gap-2 justify-end">
            {/* Coins */}
            <div className="bg-gradient-to-r from-orange-600 to-yellow-500 rounded flex-1 flex items-center px-1.5 py-1 shadow relative">
              <div className="bg-orange-300 rounded-full p-0.5 mr-1"><Coins size={12} className="text-orange-700"/></div>
              <span className="text-xs truncate font-bold">{gameState.balance.toLocaleString()}</span>
              <div className="absolute -top-1 -right-1 bg-yellow-400 text-black text-[8px] w-3 h-3 flex items-center justify-center font-black">+</div>
            </div>
            
            {/* Cash */}
            <div className="bg-gradient-to-r from-green-700 to-green-500 rounded flex-1 flex items-center justify-center px-1.5 py-1 shadow relative">
              <Banknote size={14} className="text-green-200 mr-1"/>
              <span className="text-xs font-bold">2</span>
              <div className="absolute -top-1 -right-1 bg-yellow-400 text-black text-[8px] w-3 h-3 flex items-center justify-center font-black">+</div>
            </div>
          </div>
        </div>
        
        <div className="text-right text-xs text-white py-1 font-medium shadow-black drop-shadow-md capitalize">
          {formatDate(currentDate)}
        </div>
      </div>

      {/* Main Content Area (Dashboard overlay or full screen tabs) */}
      <div className="flex-1 overflow-hidden flex flex-col relative z-10">
        {renderTab()}
      </div>

      {/* Next Game Floating Action Button (Only on Dashboard) */}
      {activeTab === 'DASHBOARD' && (
        <div className="absolute bottom-20 left-0 w-full px-2 z-20">
          <div 
            className="bg-green-600 rounded-xl shadow-[0_4px_15px_rgba(0,0,0,0.5)] p-2 flex flex-col items-center justify-between text-white cursor-pointer border-b-4 border-green-800 hover:bg-green-500 transition-colors"
            onClick={() => setActiveTab('MATCH_SETUP')}
          >
            <div className="w-full flex justify-between items-center px-4 py-2">
               <div className="flex items-center gap-3">
                 <div className="w-12 h-12 bg-green-600 rounded-full border-2 border-white flex justify-center items-center text-white text-xs font-bold shadow-md">{gameState.teamName?.substring(0,3).toUpperCase() || 'CFC'}</div>
                 <span className="font-black text-sm uppercase truncate max-w-[90px]">{gameState.teamName || 'Seu Time'}</span>
               </div>
               
               <div className="flex flex-col items-center text-center">
                  <div className="font-black text-sm text-yellow-400 flex items-center gap-1 bg-black/20 px-3 py-1 rounded-full"><Play size={14} className="fill-current" /> JOGAR</div>
                  <div className="font-bold text-[10px] uppercase text-gray-200 mt-1">{formatDate(nextMatchDate)}</div>
               </div>
               
               <div className="flex items-center gap-3">
                 <span className="font-black text-sm uppercase truncate max-w-[90px] text-right">{opponent[0]?.teamName || 'Oponente'}</span>
                 <div className="w-12 h-12 bg-red-600 rounded-full border-2 border-slate-900 flex justify-center items-center text-white text-xs font-bold shadow-md">{opponent[0]?.teamName?.substring(0,3).toUpperCase() || 'OPP'}</div>
               </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="z-30 shrink-0">
        <div className="bg-[#1e293b] h-16 w-full flex items-center justify-around px-2 shadow-[0_-4px_10px_rgba(0,0,0,0.5)] border-t border-slate-700 relative">
          <button onClick={() => setActiveTab('FINANCES')} className={`p-3 rounded-xl flex items-center justify-center transition-colors ${activeTab === 'FINANCES' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}>
            <MapPin size={24} fill="currentColor" strokeWidth={0} />
          </button>
          <button onClick={() => setActiveTab('TRANSFERS')} className={`p-3 rounded-xl flex items-center justify-center transition-colors ${activeTab === 'TRANSFERS' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}>
            <ArrowRightLeft size={24} strokeWidth={3} />
          </button>
          <button onClick={() => setActiveTab('DASHBOARD')} className={`p-3 rounded-xl flex items-center justify-center transition-colors ${activeTab === 'DASHBOARD' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}>
            <Home size={32} fill="currentColor" strokeWidth={0} />
          </button>
          <button onClick={() => setActiveTab('SQUAD')} className={`p-3 rounded-xl flex items-center justify-center transition-colors ${activeTab === 'SQUAD' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}>
            <Users size={28} fill="currentColor" strokeWidth={0} />
          </button>
          <button onClick={() => setActiveTab('MESSAGES')} className={`p-3 rounded-xl flex items-center justify-center relative transition-colors ${activeTab === 'MESSAGES' ? 'bg-slate-600 text-yellow-400' : 'text-yellow-500 hover:text-yellow-400'}`}>
            <Mail size={24} fill="currentColor" strokeWidth={0} />
            {unreadMessagesCount > 0 && (
              <span className="absolute top-2 right-1 bg-red-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold shadow">
                {unreadMessagesCount}
              </span>
            )}
          </button>
        </div>
        
        {/* Ticker */}
        <div className="bg-black text-yellow-500 text-xs py-1 whitespace-nowrap overflow-hidden">
          <div className="animate-marquee inline-block font-medium">N.Arias junta-se ao Rennes de San Lorenzo num empréstimo de uma temporada... Gabriel Biel assume o Cruzeiro com o objetivo de evitar o rebaixamento... Mercado de transferências fecha em 15 dias...</div>
        </div>
      </div>
      
    </div>
  );
}

