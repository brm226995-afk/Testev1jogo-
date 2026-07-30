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
import { NewspaperView } from './components/NewspaperView';
import { StatisticsView } from './components/StatisticsView';
import { MatchHighlightsView } from './components/MatchHighlightsView';

import { musicController } from './audio';
import { MessageSquare, Newspaper, Briefcase, Trophy, Users, DollarSign, ArrowRightLeft, Play, Menu, Volume2, VolumeX, Coins, Banknote, Save, Search, Calendar, Target, ThumbsDown, ThumbsUp, Smile, MapPin, Home, Mail, Edit2 } from 'lucide-react';

type Tab = 'NEWSPAPER' | 'STATISTICS' | 'DASHBOARD' | 'SQUAD' | 'TRANSFERS' | 'FINANCES' | 'MATCH_SETUP' | 'PRE_MATCH_INTERVIEW' | 'MATCH_PLAY' | 'POST_MATCH_INTERVIEW' | 'MESSAGES' | 'LEAGUE' | 'CALENDAR' | 'SCOUTING' | 'FUNDS' | 'STAFF' | 'TROPHY' | 'PLAYER_HUB' | 'TRAINING' | 'SOCIAL' | 'BOARD' | 'RANKINGS' | 'HIGHLIGHTS';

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
    const firstOpponent = fictionalBrazilianTeams.find(t => t !== 'Seu Time') || 'Flamengo';
    opp[0].teamName = firstOpponent;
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

  
  const generateEvents = (homeScore: number, awayScore: number, homeTeam: any[], oppName: string) => {
    let evts = [];
    let hGoals = homeScore;
    let aGoals = awayScore;
    for(let i=0; i<hGoals; i++) {
        evts.push({ time: Math.floor(Math.random() * 90) + 1, type: 'GOAL', player: homeTeam[Math.floor(Math.random() * homeTeam.length)]?.name || 'Jogador', description: 'Golaço para o time da casa!' });
    }
    for(let i=0; i<aGoals; i++) {
        evts.push({ time: Math.floor(Math.random() * 90) + 1, type: 'GOAL', player: oppName, description: 'Gol do adversário!' });
    }
    if (Math.random() > 0.5) evts.push({ time: Math.floor(Math.random() * 90) + 1, type: 'YELLOW_CARD', player: homeTeam[Math.floor(Math.random() * homeTeam.length)]?.name || 'Jogador', description: 'Falta dura.' });
    if (Math.random() > 0.8) evts.push({ time: Math.floor(Math.random() * 90) + 1, type: 'INJURY', player: homeTeam[Math.floor(Math.random() * homeTeam.length)]?.name || 'Jogador', description: 'Caiu de mau jeito, substituição.' });
    
    evts.sort((a,b) => a.time - b.time);
    return evts;
  };

  const handleSimulateAll = () => {
    let tempState = JSON.parse(JSON.stringify(gameState));
    const userTeamIdx = tempState.league.findIndex((t:any) => t.name === (tempState.teamName || 'Seu Time'));
    const userTier = tempState.league[userTeamIdx]?.tier || 'A';
    const remaining = 38 - (tempState.league[userTeamIdx]?.played || 0);
    
    if (remaining <= 0) {
       // Start new season
       tempState.league = tempState.league.map((t:any) => ({ ...t, played: 0, points: 0, wins: 0, draws: 0, losses: 0 }));
       setGameState(tempState);
       return;
    }
    
    for (let i = 0; i < remaining; i++) {
       const squadWage = tempState.squad.reduce((acc: any, p: any) => acc + p.wage, 0);
       let newLeague = tempState.league;
       let newTrophies = tempState.trophies;
       
       const currentLvl = tempState.stadiumLevel || 1;
       const capacity = [0, 5000, 15000, 30000, 50000, 60000][currentLvl];
       const ticketPrice = tempState.ticketPrice || 50;
       const expectedAttendance = Math.floor(capacity * (1 - (ticketPrice - 20)/100));
       const matchInc = Math.max(0, Math.min(capacity, expectedAttendance)) * ticketPrice;
       
       const shirtPrice = tempState.shirtPrice || 80;
       const expectedShirtsSold = Math.floor(capacity * 0.05 * (1 - (shirtPrice - 50)/150));
       const shirtIncome = Math.max(0, expectedShirtsSold) * shirtPrice;

       const kitSuppliers = [
         { name: 'Nuke', bonus: 15000 },
         { name: 'Abidas', bonus: 14000 },
         { name: 'Poma', bonus: 12000 }
       ];
       const kitBonus = kitSuppliers.find(k => k.name === tempState.kitSupplier)?.bonus || 0;

       const fanPrice = tempState.fanMembershipPrice || 30;
       const fanPerks = tempState.fanMembershipPerks;
       const fanCount = tempState.fanMembershipCount || 500;
       const fanIncome = (fanCount * fanPrice) / 4; 
       const fanCost = fanPerks ? fanIncome * 0.3 : 0;
       
       const sponsors = [
         { name: 'Bebidas Energéticas', pay: 10000, goal: 'Ganhar o jogo' },
         { name: 'Banco Digital', pay: 25000, goal: 'Ganhar de goleada (3+ gols)' },
         { name: 'Bet Apostas', pay: 5000, goal: 'Apenas jogar' }
       ];
       
       let sponsorBonus = 0;
       let newSponsorProgress = tempState.sponsorProgress || 0;
       let newActiveSponsor = tempState.activeSponsor;
       
       // user win logic
       const expectedWin = Math.random() > 0.3;
       const isWin = expectedWin;
       const isDraw = !isWin && Math.random() > 0.5;

       if (newActiveSponsor) {
          if (newActiveSponsor === 'Giga Cola' || newActiveSponsor === 'Giga Coca') {
             sponsorBonus = 150000;
          } else if (newActiveSponsor === 'AeroLinhas' && isWin) {
             newSponsorProgress += 1;
             if (newSponsorProgress >= 5) { sponsorBonus = 200000; newActiveSponsor = undefined; newSponsorProgress = 0; }
          } else if (newActiveSponsor === 'Banco Ouro' && isWin) {
             newSponsorProgress += 1;
             if (newSponsorProgress >= 10) { sponsorBonus = 300000; newActiveSponsor = undefined; newSponsorProgress = 0; }
          } else if (newActiveSponsor === 'Bet Apostas') { sponsorBonus = 5000; newActiveSponsor = undefined; }
          else if (newActiveSponsor === 'Bebidas Energéticas' && isWin) { sponsorBonus = 10000; newActiveSponsor = undefined; }
          else if (newActiveSponsor === 'Banco Digital' && isWin && Math.random() > 0.5) { sponsorBonus = 25000; newActiveSponsor = undefined; }
       }
       
       const profit = matchInc + shirtIncome + fanIncome + kitBonus + sponsorBonus - squadWage - fanCost - (currentLvl * 500);

       newLeague = newLeague.map((team:any) => {
         if (team.tier !== userTier) return team;
         if (team.name === (tempState.teamName || 'Seu Time')) {
           return { ...team, played: team.played + 1, points: team.points + (isWin ? 3 : isDraw ? 1 : 0), wins: team.wins + (isWin ? 1 : 0), draws: team.draws + (isDraw ? 1 : 0), losses: team.losses + (!isWin && !isDraw ? 1 : 0) };
         } else {
           const otherWin = Math.random() > 0.6;
           const otherDraw = !otherWin && Math.random() > 0.5;
           return { ...team, played: team.played + 1, points: team.points + (otherWin ? 3 : otherDraw ? 1 : 0), wins: team.wins + (otherWin ? 1 : 0), draws: team.draws + (otherDraw ? 1 : 0), losses: team.losses + (!otherWin && !otherDraw ? 1 : 0) };
         }
       });

       newLeague.sort((a:any, b:any) => b.points - a.points);
       
       tempState = {
         ...tempState,
         balance: tempState.balance + profit,
         day: tempState.day + 1,
         league: newLeague,
         trophies: newTrophies,
         mode: 'LEAGUE',
         sponsorProgress: newSponsorProgress,
         activeSponsor: newActiveSponsor
       };
    }
    
    // Do NOT reset league points here so the user can see the final table!
    // We just set next opponent. 
    // Also generate a match result for the history so they can see the final highlights? 
    // Actually SIMULAR TODAS skips match history generation for all those games to keep it fast, but we can just update the league table.
    
    setGameState(tempState);
    setActiveTab('DASHBOARD');
  };
const handleMatchEnd = (result: any) => {
    let newLeague = [...gameState.league];
    let newTrophies = [...gameState.trophies];
    
    const userTeamIdx = newLeague.findIndex(t => t.name === (gameState.teamName || 'Seu Time'));
    const userTeam = newLeague[userTeamIdx];
    const userTier = userTeam?.tier || 'A';
    const totalMatches = userTeam?.played || 0;
    
    // If season is already over (38 games), reset for new season BEFORE recording this match!
    if (totalMatches >= 38) {
       const leagueA = newLeague.filter(t => t.tier === 'A').sort((a, b) => b.points - a.points);
       const leagueB = newLeague.filter(t => t.tier === 'B').sort((a, b) => b.points - a.points);
       
       if (leagueA[0].name === (gameState.teamName || 'Seu Time')) {
          newTrophies.push(`Campeão Série A (Ano ${Math.floor(gameState.day/38) + 1}) - ${leagueA[0].points} pts`);
       } else if (leagueB[0].name === (gameState.teamName || 'Seu Time')) {
          newTrophies.push(`Campeão Série B (Ano ${Math.floor(gameState.day/38) + 1}) - ${leagueB[0].points} pts`);
       }

       const relegatedFromA = leagueA.slice(-4);
       const promotedFromB = leagueB.slice(0, 3);
       relegatedFromA.forEach(t => t.tier = 'B');
       promotedFromB.forEach(t => t.tier = 'A');
       
       newLeague = newLeague.map(t => ({ ...t, played: 0, points: 0, wins: 0, draws: 0, losses: 0 }));
    }

    const isWin = result.homeScore > result.awayScore;
    const isDraw = result.homeScore === result.awayScore;

    const squadWage = gameState.squad.reduce((acc, p) => acc + p.wage, 0);
    const currentLvl = gameState.stadiumLevel || 1;
    const capacity = [0, 5000, 15000, 30000, 50000, 60000][currentLvl];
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
    const fanCount = gameState.fanMembershipCount || 500;
    const fanIncome = (fanCount * fanPrice) / 4; 
    const fanCost = fanPerks ? fanIncome * 0.3 : 0;

    let sponsorBonus = 0;
    let newSponsorProgress = gameState.sponsorProgress || 0;
    let newActiveSponsor = gameState.activeSponsor;

    if (newActiveSponsor) {
       if (newActiveSponsor === 'Giga Cola' || newActiveSponsor === 'Giga Coca') {
          sponsorBonus = 150000; // Paga €150.000 por cada partida jogada!
       } else if (newActiveSponsor === 'AeroLinhas' && isWin) {
          newSponsorProgress += 1;
          if (newSponsorProgress >= 5) { sponsorBonus = 200000; newActiveSponsor = undefined; newSponsorProgress = 0; }
       } else if (newActiveSponsor === 'Banco Ouro' && isWin) {
          newSponsorProgress += 1;
          if (newSponsorProgress >= 10) { sponsorBonus = 300000; newActiveSponsor = undefined; newSponsorProgress = 0; }
       } else if (newActiveSponsor === 'Bet Apostas') { sponsorBonus = 5000; newActiveSponsor = undefined; }
       else if (newActiveSponsor === 'Bebidas Energéticas' && isWin) { sponsorBonus = 10000; newActiveSponsor = undefined; }
       else if (newActiveSponsor === 'Banco Digital' && (result.homeScore - result.awayScore >= 3)) { sponsorBonus = 25000; newActiveSponsor = undefined; }
    }

    const profit = matchInc + shirtIncome + fanIncome + kitBonus + sponsorBonus - squadWage - fanCost - (currentLvl * 500);

    newLeague = newLeague.map(team => {
      if (team.tier !== userTier) return team;
      
      if (team.name === (gameState.teamName || 'Seu Time')) {
        return {
          ...team,
          played: team.played + 1,
          points: team.points + (isWin ? 3 : isDraw ? 1 : 0),
          wins: team.wins + (isWin ? 1 : 0),
          draws: team.draws + (isDraw ? 1 : 0),
          losses: team.losses + (!isWin && !isDraw ? 1 : 0)
        };
      } else if (team.name === result.opponentName) {
        return {
          ...team,
          played: team.played + 1,
          points: team.points + (!isWin && !isDraw ? 3 : isDraw ? 1 : 0),
          wins: team.wins + (!isWin && !isDraw ? 1 : 0),
          draws: team.draws + (isDraw ? 1 : 0),
          losses: team.losses + (isWin ? 1 : 0)
        };
      } else {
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

    newLeague.sort((a, b) => b.points - a.points);
    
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
         body: evt.desc + (evt.balance > 0 ? ` Bônus de €${evt.balance}` : ` Prejuízo de €${Math.abs(evt.balance)}`),
         read: false,
         day: gameState.day
       });
    }

    setGameState(prev => ({
      ...prev,
      day: prev.day + 1,
      balance: prev.balance + profit + eventBalanceMod,
      league: newLeague,
      trophies: newTrophies,
      messages: newMessages,
      sponsorProgress: newSponsorProgress,
      activeSponsor: newActiveSponsor
    }));

    const oppTier = newLeague.find(t => t.name === (gameState.teamName || 'Seu Time'))?.tier || 'A';
    const possibleOpponents = newLeague.filter(t => t.tier === oppTier && t.name !== (gameState.teamName || 'Seu Time'));
    const nextOpponentName = possibleOpponents[Math.floor(Math.random() * possibleOpponents.length)]?.name || 'Oponente';
    const opp = generateOpponent(Math.min(90, 55 + gameState.day));
    opp[0].teamName = nextOpponentName;
    setOpponent(opp);
    setActiveTab('POST_MATCH_INTERVIEW');
  };

  const unreadMessagesCount = gameState.messages.filter(m => !m.read).length;

  const renderTab = () => {
    switch (activeTab) {
      case 'DASHBOARD':
        return (
          <div className="flex-1 flex flex-col p-4 z-10 relative overflow-y-auto bg-slate-950 text-slate-100 pb-[120px]">
            {/* Header / Manager Profile */}
            <div className="flex items-center gap-4 mb-6 bg-slate-900/50 p-4 rounded-3xl border border-slate-800 backdrop-blur-sm">
              <div className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <span className="text-xl font-black text-white uppercase">{gameState.teamName?.substring(0,3) || 'CFC'}</span>
              </div>
              <div className="flex-1 flex flex-col">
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
                    className="text-2xl font-bold bg-slate-800/80 px-3 py-1.5 rounded-xl w-full outline-none focus:ring-2 focus:ring-blue-500 text-white"
                    autoFocus
                  />
                ) : (
                  <div 
                    className="text-2xl font-bold flex items-center gap-2 cursor-pointer group"
                    onClick={() => { setTempName(gameState.managerName); setIsEditingName(true); }}
                  >
                    <span>{gameState.managerName}</span>
                    <Edit2 size={16} className="text-slate-500 group-hover:text-blue-400 transition-colors" />
                  </div>
                )}
                <span className="text-sm font-medium text-slate-400 uppercase tracking-widest">{gameState.teamName || 'Clube'}</span>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Nível</span>
                <div className="bg-slate-800 text-blue-400 font-black text-xl px-4 py-2 rounded-xl border border-slate-700">
                  57
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 mb-4">
               {/* League Status */}
               <div 
                 className="bg-slate-900/40 rounded-3xl p-5 border border-slate-800 hover:border-slate-700 hover:bg-slate-900/60 transition-all cursor-pointer group"
                 onClick={() => setActiveTab('LEAGUE')}
               >
                 <div className="flex justify-between items-center mb-4">
                   <div className="flex items-center gap-2">
                     <Trophy size={20} className="text-yellow-500" />
                     <h3 className="font-bold text-sm text-slate-300 uppercase tracking-wider">Campeonato</h3>
                   </div>
                   <span className="text-xs font-bold text-slate-500 group-hover:text-blue-400 transition-colors">VER TABELA &rarr;</span>
                 </div>
                 
                 <div className="flex flex-col gap-2">
                   {gameState.league.filter(t => t.tier === (gameState.league.find(l => l.name === (gameState.teamName || 'Seu Time'))?.tier || 'A'))
                      .sort((a,b) => b.points - a.points).slice(0, 4).map((team, idx) => (
                      <div key={team.name} className={`flex items-center justify-between p-2 rounded-xl transition-colors ${team.name === (gameState.teamName || 'Seu Time') ? 'bg-blue-600/20 border border-blue-500/30' : 'bg-slate-950/50 border border-transparent'}`}>
                        <div className="flex items-center gap-3">
                          <span className={`w-5 text-center font-bold text-xs ${team.name === (gameState.teamName || 'Seu Time') ? 'text-blue-400' : 'text-slate-500'}`}>{idx+1}</span>
                          <span className={`font-semibold text-sm ${team.name === (gameState.teamName || 'Seu Time') ? 'text-blue-100' : 'text-slate-300'}`}>{team.name}</span>
                        </div>
                        <div className="flex gap-4">
                           <span className="text-xs font-medium text-slate-500 w-4 text-center">{team.played}</span>
                           <span className="text-sm font-bold text-slate-200 w-6 text-right">{team.points}</span>
                        </div>
                      </div>
                   ))}
                 </div>
               </div>
            </div>

            {/* Grid of Actions */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div onClick={() => setActiveTab('CALENDAR')} className="bg-slate-900/40 rounded-2xl p-4 border border-slate-800 hover:border-blue-500/50 hover:bg-blue-500/10 transition-all cursor-pointer flex flex-col items-center text-center gap-2">
                <Calendar size={24} className="text-blue-400" />
                <span className="font-bold text-xs text-slate-200 uppercase tracking-wider">Calendário</span>
              </div>
              <div onClick={() => setActiveTab('SCOUTING')} className="bg-slate-900/40 rounded-2xl p-4 border border-slate-800 hover:border-emerald-500/50 hover:bg-emerald-500/10 transition-all cursor-pointer flex flex-col items-center text-center gap-2">
                <Search size={24} className="text-emerald-400" />
                <span className="font-bold text-xs text-slate-200 uppercase tracking-wider">Olheiro</span>
              </div>
              <div onClick={() => setActiveTab('STATISTICS')} className="bg-slate-900/40 rounded-2xl p-4 border border-slate-800 hover:border-indigo-500/50 hover:bg-indigo-500/10 transition-all cursor-pointer flex flex-col items-center text-center gap-2">
                <span className="text-2xl">📈</span>
                <span className="font-bold text-xs text-slate-200 uppercase tracking-wider">Estatísticas</span>
              </div>
              <div onClick={() => setActiveTab('NEWSPAPER')} className="bg-slate-900/40 rounded-2xl p-4 border border-slate-800 hover:border-amber-500/50 hover:bg-amber-500/10 transition-all cursor-pointer flex flex-col items-center text-center gap-2">
                <span className="text-2xl">📰</span>
                <span className="font-bold text-xs text-slate-200 uppercase tracking-wider">Jornal</span>
              </div>
              <div onClick={() => setActiveTab('BOARD')} className="bg-slate-900/40 rounded-2xl p-4 border border-slate-800 hover:border-purple-500/50 hover:bg-purple-500/10 transition-all cursor-pointer flex flex-col items-center text-center gap-2">
                <Briefcase size={24} className="text-purple-400" />
                <span className="font-bold text-xs text-slate-200 uppercase tracking-wider">Diretoria</span>
              </div>
              <div onClick={() => setActiveTab('TRAINING')} className="bg-slate-900/40 rounded-2xl p-4 border border-slate-800 hover:border-rose-500/50 hover:bg-rose-500/10 transition-all cursor-pointer flex flex-col items-center text-center gap-2">
                <Target size={24} className="text-rose-400" />
                <span className="font-bold text-xs text-slate-200 uppercase tracking-wider">Treino</span>
              </div>
              <div onClick={() => setActiveTab('SOCIAL')} className="bg-slate-900/40 rounded-2xl p-4 border border-slate-800 hover:border-sky-500/50 hover:bg-sky-500/10 transition-all cursor-pointer flex flex-col items-center text-center gap-2">
                <MessageSquare size={24} className="text-sky-400" />
                <span className="font-bold text-xs text-slate-200 uppercase tracking-wider">Social</span>
              </div>
              <div onClick={() => setActiveTab('RANKINGS')} className="bg-slate-900/40 rounded-2xl p-4 border border-slate-800 hover:border-fuchsia-500/50 hover:bg-fuchsia-500/10 transition-all cursor-pointer flex flex-col items-center text-center gap-2">
                <Trophy size={24} className="text-fuchsia-400" />
                <span className="font-bold text-xs text-slate-200 uppercase tracking-wider">Ranking</span>
              </div>
            </div>
            
            {/* Morale/Confidence Summary */}
            <div className="flex gap-4">
               <div className="flex-1 bg-slate-900/40 rounded-3xl p-4 border border-slate-800 flex items-center justify-between" onClick={() => setActiveTab('STAFF')}>
                  <div>
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Confiança Conselho</div>
                    <div className="flex items-center gap-2 text-emerald-400 font-bold text-lg"><ThumbsUp size={16} /> 71%</div>
                  </div>
               </div>
               <div className="flex-1 bg-slate-900/40 rounded-3xl p-4 border border-slate-800 flex items-center justify-between" onClick={() => setActiveTab('STAFF')}>
                  <div>
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Moral do Elenco</div>
                    <div className="flex items-center gap-2 text-blue-400 font-bold text-lg"><Smile size={16} /> Alta</div>
                  </div>
               </div>
            </div>
          </div>
        );
      case 'SQUAD':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><SquadView squad={gameState.squad} setSquad={(squad) => setGameState({...gameState, squad})} /></div>;
      case 'TRANSFERS':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><TransferView market={market} squad={gameState.squad} balance={gameState.balance} onBuy={handleBuy} onSell={handleSell} gameState={gameState} setGameState={setGameState} setMarket={setMarket} /></div>;
      case 'SCOUTING':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><TransferView market={market} squad={gameState.squad} balance={gameState.balance} onBuy={handleBuy} onSell={handleSell} gameState={gameState} setGameState={setGameState} defaultTab="SCOUT" /></div>;
      case 'TRAINING':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><TrainingView gameState={gameState} setGameState={setGameState} /></div>;
      case 'FINANCES':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><FinanceView gameState={gameState} setGameState={setGameState} squadWage={squadWage} /></div>;
      case 'HIGHLIGHTS':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><MatchHighlightsView gameState={gameState} matchHistory={matchHistory} /></div>;
      case 'LEAGUE':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><LeagueView gameState={gameState} setGameState={setGameState} /></div>;
      case 'CALENDAR':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><CalendarView matchHistory={matchHistory} currentDay={gameState.day} /></div>;
      case 'SOCIAL':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><SocialView gameState={gameState} setGameState={setGameState} /></div>;
            case 'RANKINGS':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><RankingsView gameState={gameState} /></div>;
      case 'BOARD':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><BoardView gameState={gameState} setGameState={setGameState} /></div>;
      case 'STAFF':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><StaffView gameState={gameState} setGameState={setGameState} /></div>;
      case 'MESSAGES':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><MessagesView messages={gameState.messages} setGameState={setGameState} /></div>;
      case 'NEWSPAPER':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><NewspaperView gameState={gameState} matchHistory={matchHistory} /></div>;
      case 'STATISTICS':
        return <div className="z-20 relative bg-gray-900/95 w-full h-full"><StatisticsView gameState={gameState} matchHistory={matchHistory} /></div>;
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
                onClick={() => {
                   const hScore = Math.floor(Math.random() * 4);
                   const aScore = Math.floor(Math.random() * 3);
                   handleMatchEnd({ homeScore: hScore, awayScore: aScore, opponentName: opponent[0]?.teamName || 'Oponente' });
                }}
                className="relative overflow-hidden bg-gradient-to-r from-blue-900 to-cyan-900 hover:from-blue-800 hover:to-cyan-800 p-5 rounded-2xl shadow-xl flex items-center gap-4 transition-transform hover:-translate-y-1 cursor-pointer border border-blue-400/30 group"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-colors"></div>
                <div className="bg-blue-500/20 p-3 rounded-xl border border-blue-400/30 group-hover:scale-110 transition-transform">
                  <Play size={28} className="text-blue-300" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-xl font-black tracking-widest text-white">SIMULAÇÃO RÁPIDA</span>
                  <span className="text-xs text-blue-300/80 uppercase font-bold mt-1">Resultado Imediato</span>
                </div>
              </button>
              
              <button 
                onClick={() => handleSimulateAll()}
                className="relative overflow-hidden bg-gradient-to-r from-purple-900 to-pink-900 hover:from-purple-800 hover:to-pink-800 p-5 rounded-2xl shadow-xl flex items-center gap-4 transition-transform hover:-translate-y-1 cursor-pointer border border-purple-400/30 group"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition-colors"></div>
                <div className="bg-purple-500/20 p-3 rounded-xl border border-purple-400/30 group-hover:scale-110 transition-transform">
                  <Play size={28} className="text-purple-300" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-xl font-black tracking-widest text-white">SIMULAR TODAS</span>
                  <span className="text-xs text-purple-300/80 uppercase font-bold mt-1">Finalizar Campeonato</span>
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
            <div 
              className="bg-gradient-to-r from-orange-600 to-yellow-500 rounded flex-1 flex items-center px-1.5 py-1 shadow relative cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => {
                 if (window.confirm('Deseja injetar 500.000 no fundo disponível?')) {
                    setGameState(prev => ({ ...prev, balance: prev.balance + 500000 }));
                 }
              }}
              title="Injetar Fundos"
            >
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
        <div className="absolute bottom-24 left-0 w-full px-4 z-20">
          <div 
            className="bg-blue-600 rounded-3xl shadow-xl p-2 flex flex-col items-center justify-between text-white cursor-pointer hover:bg-blue-500 transition-colors border border-blue-400/30 backdrop-blur-md"
            onClick={() => setActiveTab('MATCH_SETUP')}
          >
            <div className="w-full flex justify-between items-center px-4 py-2">
               <div className="flex items-center gap-3">
                 <div className="w-12 h-12 bg-blue-700/50 rounded-2xl flex justify-center items-center text-white text-xs font-bold shadow-inner">{gameState.teamName?.substring(0,3).toUpperCase() || 'CFC'}</div>
                 <span className="font-bold text-sm uppercase truncate max-w-[90px] text-blue-50">{gameState.teamName || 'Seu Time'}</span>
               </div>
               
               <div className="flex flex-col items-center justify-center shrink-0 mx-2">
                 <span className="text-[10px] text-blue-200 uppercase tracking-widest mb-1">Campeonato - Rodada {(gameState.league.find(t => t.name === (gameState.teamName || 'Seu Time'))?.played || 0) + 1}</span>
                 <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm shadow-inner">
                    <Play size={20} className="text-white ml-0.5" fill="currentColor" />
                 </div>
               </div>
               
               <div className="flex items-center gap-3 justify-end">
                 <span className="font-bold text-sm uppercase truncate text-right max-w-[90px] text-red-50">{opponent[0]?.teamName || 'Oponente'}</span>
                 <div className="w-12 h-12 bg-red-600/50 rounded-2xl flex justify-center items-center text-white text-xs font-bold shadow-inner">{opponent[0]?.teamName?.substring(0,3).toUpperCase() || 'OPP'}</div>
               </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="bg-slate-950/90 text-white flex justify-around items-center px-4 py-4 pb-8 relative z-30 border-t border-slate-800 backdrop-blur-xl">
        <div className="flex w-full justify-between max-w-md mx-auto">
          <button onClick={() => setActiveTab('MESSAGES')} className={`relative p-3 rounded-2xl flex items-center justify-center transition-all ${activeTab === 'MESSAGES' ? 'bg-blue-600/20 text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}>
            <Mail size={24} strokeWidth={2} />
            {unreadMessagesCount > 0 && (
              <span className="absolute top-2 right-2 bg-rose-500 w-3 h-3 rounded-full border-2 border-slate-950"></span>
            )}
          </button>
          <button onClick={() => setActiveTab('TRANSFERS')} className={`p-3 rounded-2xl flex items-center justify-center transition-all ${activeTab === 'TRANSFERS' ? 'bg-blue-600/20 text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}>
            <ArrowRightLeft size={24} strokeWidth={2} />
          </button>
          <button onClick={() => setActiveTab('DASHBOARD')} className={`p-3 rounded-2xl flex items-center justify-center transition-all ${activeTab === 'DASHBOARD' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 scale-110' : 'text-slate-500 hover:text-slate-300'}`}>
            <Home size={28} fill={activeTab === 'DASHBOARD' ? "currentColor" : "none"} strokeWidth={activeTab === 'DASHBOARD' ? 0 : 2} />
          </button>
          <button onClick={() => setActiveTab('SQUAD')} className={`p-3 rounded-2xl flex items-center justify-center transition-all ${activeTab === 'SQUAD' ? 'bg-blue-600/20 text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}>
            <Users size={24} strokeWidth={2} />
          </button>
          <button onClick={() => setActiveTab('FINANCES')} className={`p-3 rounded-2xl flex items-center justify-center transition-all ${activeTab === 'FINANCES' ? 'bg-blue-600/20 text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}>
            <Banknote size={24} strokeWidth={2} />
          </button>
          <button onClick={() => setActiveTab('HIGHLIGHTS')} className={`p-3 rounded-2xl flex items-center justify-center transition-all ${activeTab === 'HIGHLIGHTS' ? 'bg-blue-600/20 text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}>
            <Newspaper size={24} strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}

