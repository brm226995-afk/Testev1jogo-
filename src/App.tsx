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
          <div className="flex-1 flex flex-col p-4 z-10 relative overflow-y-auto bg-slate-50 text-slate-900 pb-[120px]">
            {/* Header / Manager Profile */}
            <div className="flex items-center gap-4 mb-6 bg-white p-4 rounded-3xl border border-slate-200 shadow-sm">
              <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-md shrink-0">
                <span className="text-xl font-black text-white uppercase">{gameState.teamName?.substring(0,3) || 'CFC'}</span>
              </div>
              <div className="flex-1 flex flex-col min-w-0">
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
                    className="text-xl font-black bg-slate-100 px-3 py-1 rounded-xl w-full outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900"
                    autoFocus
                  />
                ) : (
                  <div 
                    className="text-xl font-black flex items-center gap-2 cursor-pointer group text-slate-900 truncate"
                    onClick={() => { setTempName(gameState.managerName); setIsEditingName(true); }}
                  >
                    <span className="truncate">{gameState.managerName}</span>
                    <Edit2 size={16} className="text-slate-400 group-hover:text-emerald-600 transition-colors shrink-0" />
                  </div>
                )}
                <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest truncate">{gameState.teamName || 'Clube'}</span>
              </div>
              <div className="flex flex-col items-end shrink-0">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider mb-0.5">Nível</span>
                <div className="bg-emerald-50 text-emerald-800 font-black text-lg px-3.5 py-1.5 rounded-xl border border-emerald-200">
                  57
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 mb-4">
               {/* League Status */}
               <div 
                 className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm hover:border-emerald-300 transition-all cursor-pointer group"
                 onClick={() => setActiveTab('LEAGUE')}
               >
                 <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-2">
                   <div className="flex items-center gap-2">
                     <Trophy size={18} className="text-amber-500" />
                     <h3 className="font-black text-xs text-slate-900 uppercase tracking-wider">Campeonato</h3>
                   </div>
                   <span className="text-xs font-black text-emerald-700 group-hover:underline transition-colors">TABELA COMPLETA &rarr;</span>
                 </div>
                 
                 <div className="flex flex-col gap-2">
                   {gameState.league.filter(t => t.tier === (gameState.league.find(l => l.name === (gameState.teamName || 'Seu Time'))?.tier || 'A'))
                      .sort((a,b) => b.points - a.points).slice(0, 4).map((team, idx) => (
                      <div key={team.name} className={`flex items-center justify-between p-2.5 rounded-2xl transition-colors ${team.name === (gameState.teamName || 'Seu Time') ? 'bg-emerald-50 border border-emerald-300 font-extrabold' : 'bg-slate-50 border border-slate-100'}`}>
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`w-5 text-center font-black text-xs ${team.name === (gameState.teamName || 'Seu Time') ? 'text-emerald-700' : 'text-slate-400'}`}>{idx+1}</span>
                          <span className={`text-xs truncate ${team.name === (gameState.teamName || 'Seu Time') ? 'text-slate-900 font-black' : 'text-slate-700 font-bold'}`}>{team.name}</span>
                        </div>
                        <div className="flex gap-4 shrink-0">
                           <span className="text-xs font-semibold text-slate-400 w-4 text-center">{team.played}</span>
                           <span className="text-xs font-black text-slate-900 w-6 text-right">{team.points} pts</span>
                        </div>
                      </div>
                   ))}
                 </div>
               </div>
            </div>

            {/* Grid of Actions */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div onClick={() => setActiveTab('CALENDAR')} className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 transition-all cursor-pointer flex flex-col items-center text-center gap-2 shadow-sm">
                <Calendar size={22} className="text-blue-600" />
                <span className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">Calendário</span>
              </div>
              <div onClick={() => setActiveTab('SCOUTING')} className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/50 transition-all cursor-pointer flex flex-col items-center text-center gap-2 shadow-sm">
                <Search size={22} className="text-emerald-600" />
                <span className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">Olheiro</span>
              </div>
              <div onClick={() => setActiveTab('STATISTICS')} className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 transition-all cursor-pointer flex flex-col items-center text-center gap-2 shadow-sm">
                <span className="text-xl">📈</span>
                <span className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">Estatísticas</span>
              </div>
              <div onClick={() => setActiveTab('NEWSPAPER')} className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-amber-400 hover:bg-amber-50/50 transition-all cursor-pointer flex flex-col items-center text-center gap-2 shadow-sm">
                <span className="text-xl">📰</span>
                <span className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">Jornal</span>
              </div>
              <div onClick={() => setActiveTab('BOARD')} className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-purple-400 hover:bg-purple-50/50 transition-all cursor-pointer flex flex-col items-center text-center gap-2 shadow-sm">
                <Briefcase size={22} className="text-purple-600" />
                <span className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">Diretoria</span>
              </div>
              <div onClick={() => setActiveTab('TRAINING')} className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-rose-400 hover:bg-rose-50/50 transition-all cursor-pointer flex flex-col items-center text-center gap-2 shadow-sm">
                <Target size={22} className="text-rose-600" />
                <span className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">Treino</span>
              </div>
              <div onClick={() => setActiveTab('SOCIAL')} className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-sky-400 hover:bg-sky-50/50 transition-all cursor-pointer flex flex-col items-center text-center gap-2 shadow-sm">
                <MessageSquare size={22} className="text-sky-600" />
                <span className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">Social</span>
              </div>
              <div onClick={() => setActiveTab('RANKINGS')} className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-fuchsia-400 hover:bg-fuchsia-50/50 transition-all cursor-pointer flex flex-col items-center text-center gap-2 shadow-sm">
                <Trophy size={22} className="text-fuchsia-600" />
                <span className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">Ranking</span>
              </div>
            </div>
            
            {/* Morale/Confidence Summary */}
            <div className="flex gap-4">
               <div className="flex-1 bg-white rounded-3xl p-4 border border-slate-200 shadow-sm flex items-center justify-between cursor-pointer hover:border-emerald-300 transition-all" onClick={() => setActiveTab('STAFF')}>
                  <div>
                    <div className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider mb-1">Confiança Conselho</div>
                    <div className="flex items-center gap-2 text-emerald-600 font-black text-lg"><ThumbsUp size={16} /> 71%</div>
                  </div>
               </div>
               <div className="flex-1 bg-white rounded-3xl p-4 border border-slate-200 shadow-sm flex items-center justify-between cursor-pointer hover:border-blue-300 transition-all" onClick={() => setActiveTab('STAFF')}>
                  <div>
                    <div className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider mb-1">Moral do Elenco</div>
                    <div className="flex items-center gap-2 text-blue-600 font-black text-lg"><Smile size={16} /> Alta</div>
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
        return <div className="z-20 relative bg-slate-50 w-full h-full"><TrainingView gameState={gameState} setGameState={setGameState} /></div>;
      case 'FINANCES':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><FinanceView gameState={gameState} setGameState={setGameState} squadWage={squadWage} /></div>;
      case 'HIGHLIGHTS':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><MatchHighlightsView gameState={gameState} matchHistory={matchHistory} /></div>;
      case 'LEAGUE':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><LeagueView gameState={gameState} setGameState={setGameState} /></div>;
      case 'CALENDAR':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><CalendarView matchHistory={matchHistory} currentDay={gameState.day} /></div>;
      case 'SOCIAL':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><SocialView gameState={gameState} setGameState={setGameState} /></div>;
      case 'RANKINGS':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><RankingsView gameState={gameState} /></div>;
      case 'BOARD':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><BoardView gameState={gameState} setGameState={setGameState} /></div>;
      case 'STAFF':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><StaffView gameState={gameState} setGameState={setGameState} /></div>;
      case 'MESSAGES':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><MessagesView messages={gameState.messages} setGameState={setGameState} /></div>;
      case 'NEWSPAPER':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><NewspaperView gameState={gameState} matchHistory={matchHistory} /></div>;
      case 'STATISTICS':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><StatisticsView gameState={gameState} matchHistory={matchHistory} /></div>;
      case 'TROPHY':
        return <div className="z-20 relative bg-slate-50 w-full h-full"><TrophyView gameState={gameState} /></div>;
      case 'MATCH_SETUP':
        return (
          <div className="z-20 relative p-4 flex flex-col items-center justify-center h-full text-slate-900 bg-slate-50 w-full overflow-y-auto pb-28">
            <h2 className="text-2xl mb-6 text-slate-900 font-black uppercase tracking-tight">Opções de Jogo</h2>

            <div className="bg-white p-5 rounded-3xl mb-4 shadow-sm text-center w-full max-w-sm border border-slate-200">
              <label className="block text-slate-500 text-xs font-black mb-3 uppercase">Tempo de Partida: <span className="text-emerald-700">{matchMinutes} min</span></label>
              <input 
                type="range" 
                min="10" 
                max="90" 
                step="10" 
                value={matchMinutes} 
                onChange={e => setMatchMinutes(Number(e.target.value))} 
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
              />
            </div>

            <div className="bg-white p-5 rounded-3xl mb-6 shadow-sm text-center w-full max-w-sm border border-slate-200">
              <label className="block text-slate-500 text-xs font-black mb-3 uppercase">Dificuldade</label>
              <div className="flex gap-2">
                <button 
                  onClick={() => setDifficulty('EASY')} 
                  className={`flex-1 py-2.5 rounded-2xl font-black text-xs uppercase transition-all ${difficulty === 'EASY' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >Fácil</button>
                <button 
                  onClick={() => setDifficulty('MEDIUM')} 
                  className={`flex-1 py-2.5 rounded-2xl font-black text-xs uppercase transition-all ${difficulty === 'MEDIUM' ? 'bg-amber-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >Médio</button>
                <button 
                  onClick={() => setDifficulty('HARD')} 
                  className={`flex-1 py-2.5 rounded-2xl font-black text-xs uppercase transition-all ${difficulty === 'HARD' ? 'bg-rose-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >Difícil</button>
              </div>
            </div>
            
            <div className="flex gap-3 mb-6 flex-col w-full max-w-sm">
              <button 
                onClick={() => { setIsManual(false); setActiveTab('PRE_MATCH_INTERVIEW'); }}
                className="bg-emerald-600 hover:bg-emerald-500 p-4 rounded-2xl shadow-md flex items-center gap-4 transition-all hover:-translate-y-0.5 cursor-pointer border border-emerald-500 text-white group"
              >
                <div className="bg-white/20 p-2.5 rounded-xl group-hover:scale-110 transition-transform">
                  <Play size={24} className="text-white" fill="currentColor" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-lg font-black tracking-wide">SIMULAÇÃO</span>
                  <span className="text-xs text-emerald-100 font-bold">Assistir como Treinador</span>
                </div>
              </button>
              
              <button 
                onClick={() => {
                   const hScore = Math.floor(Math.random() * 4);
                   const aScore = Math.floor(Math.random() * 3);
                   handleMatchEnd({ homeScore: hScore, awayScore: aScore, opponentName: opponent[0]?.teamName || 'Oponente' });
                }}
                className="bg-blue-600 hover:bg-blue-500 p-4 rounded-2xl shadow-md flex items-center gap-4 transition-all hover:-translate-y-0.5 cursor-pointer border border-blue-500 text-white group"
              >
                <div className="bg-white/20 p-2.5 rounded-xl group-hover:scale-110 transition-transform">
                  <Play size={24} className="text-white" fill="currentColor" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-lg font-black tracking-wide">SIMULAÇÃO RÁPIDA</span>
                  <span className="text-xs text-blue-100 font-bold">Resultado Imediato</span>
                </div>
              </button>
              
              <button 
                onClick={() => handleSimulateAll()}
                className="bg-purple-600 hover:bg-purple-500 p-4 rounded-2xl shadow-md flex items-center gap-4 transition-all hover:-translate-y-0.5 cursor-pointer border border-purple-500 text-white group"
              >
                <div className="bg-white/20 p-2.5 rounded-xl group-hover:scale-110 transition-transform">
                  <Play size={24} className="text-white" fill="currentColor" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-lg font-black tracking-wide">SIMULAR TODAS</span>
                  <span className="text-xs text-purple-100 font-bold">Finalizar Campeonato</span>
                </div>
              </button>
              <button 
                onClick={() => { setIsManual(true); setActiveTab('PLAYER_HUB'); }}
                className="bg-rose-600 hover:bg-rose-500 p-4 rounded-2xl shadow-md flex items-center gap-4 transition-all hover:-translate-y-0.5 cursor-pointer border border-rose-500 text-white group"
              >
                <div className="bg-white/20 p-2.5 rounded-xl group-hover:scale-110 transition-transform">
                  <Users size={24} className="text-white" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-lg font-black tracking-wide">MODO JOGADOR</span>
                  <span className="text-xs text-rose-100 font-bold">Controlar um Atleta</span>
                </div>
              </button>
            </div>
            
            <button onClick={() => setActiveTab('DASHBOARD')} className="text-slate-500 hover:text-slate-900 font-black text-xs uppercase underline cursor-pointer mt-2">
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
            className="bg-emerald-600 rounded-3xl shadow-lg p-2.5 flex flex-col items-center justify-between text-white cursor-pointer hover:bg-emerald-500 transition-all border border-emerald-400/40 active:scale-[0.99]"
            onClick={() => setActiveTab('MATCH_SETUP')}
          >
            <div className="w-full flex justify-between items-center px-2 py-1 gap-2">
               {/* Home Team */}
               <div className="flex items-center gap-2 flex-1 min-w-0">
                 <div className="w-10 h-10 shrink-0 bg-white/20 rounded-2xl flex justify-center items-center text-white text-xs font-black shadow-inner">
                   {gameState.teamName?.substring(0,3).toUpperCase() || 'CFC'}
                 </div>
                 <span className="font-extrabold text-xs uppercase truncate text-white min-w-0">
                   {gameState.teamName || 'Seu Time'}
                 </span>
               </div>
               
               {/* Center Action */}
               <div className="flex flex-col items-center justify-center shrink-0 px-1 text-center">
                 <span className="text-[9px] text-emerald-100 font-extrabold uppercase tracking-wider mb-0.5">
                   Rodada {(gameState.league.find(t => t.name === (gameState.teamName || 'Seu Time'))?.played || 0) + 1}
                 </span>
                 <div className="bg-white text-emerald-800 p-2 rounded-xl shadow-md">
                    <Play size={16} fill="currentColor" className="ml-0.5" />
                 </div>
               </div>
               
               {/* Away Team */}
               <div className="flex items-center gap-2 justify-end flex-1 min-w-0">
                 <span className="font-extrabold text-xs uppercase truncate text-right text-emerald-50 min-w-0">
                   {opponent[0]?.teamName || 'Oponente'}
                 </span>
                 <div className="w-10 h-10 shrink-0 bg-slate-900/40 rounded-2xl flex justify-center items-center text-white text-xs font-black shadow-inner">
                   {opponent[0]?.teamName?.substring(0,3).toUpperCase() || 'OPP'}
                 </div>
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

