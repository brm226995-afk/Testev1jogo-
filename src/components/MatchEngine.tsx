import React, { useEffect, useRef, useState } from 'react';
import { FootballPlayer, MatchResult } from '../types';

interface MatchEngineProps {
  homeTeam: FootballPlayer[];
  awayTeam: FootballPlayer[];
  isManual: boolean;
  onMatchEnd: (result: MatchResult) => void;
  matchMinutes: number;
  homeName: string;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
}

// Simple physics/game state constants
const PITCH_WIDTH = 800;
const PITCH_HEIGHT = 400;
const GOAL_Y = 150;
const GOAL_HEIGHT = 100;
const BALL_RADIUS = 5;
const PLAYER_RADIUS = 10;
const FPS = 60;

interface Entity {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface MatchPlayer extends Entity {
  id: string;
  isHome: boolean;
  player: FootballPlayer;
  speed: number;
  role: 'GK' | 'OUTFIELD';
  isControlled: boolean;
  idx: number;
}

export const MatchEngine = ({ homeTeam, awayTeam, isManual, onMatchEnd, matchMinutes, difficulty = 'MEDIUM', homeName }: MatchEngineProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [time, setTime] = useState(0);
  const [score, setScore] = useState({ home: 0, away: 0 });
  const [matchStats, setMatchStats] = useState({ homePossession: 0, awayPossession: 0, homeShots: 0, awayShots: 0, homePasses: 0, awayPasses: 0 });
  const [isPlaying, setIsPlaying] = useState(false);
  const [goalCelebration, setGoalCelebration] = useState<'HOME' | 'AWAY' | null>(null);
  const [refereeEvent, setRefereeEvent] = useState<string | null>(null);
  
  // Input state for manual control
  const keys = useRef<{ [key: string]: boolean }>({});
  const joystickRef = useRef<{ active: boolean, originX: number, originY: number, x: number, y: number }>({ active: false, originX: 0, originY: 0, x: 0, y: 0 });
  const celebrationTimer = useRef<number>(0);
  const [joystickUI, setJoystickUI] = useState({ active: false, ox: 0, oy: 0, x: 0, y: 0 });

  const opponentName = (awayTeam as any)[0]?.teamName || "Opponent FC";

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { keys.current[e.key] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keys.current[e.key] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const handleJoystickStart = (e: React.TouchEvent<HTMLDivElement> | React.MouseEvent<HTMLDivElement>) => {
    const clientX = 'touches' in e ? e.targetTouches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.targetTouches[0].clientY : (e as React.MouseEvent).clientY;
    joystickRef.current = { active: true, originX: clientX, originY: clientY, x: 0, y: 0 };
    setJoystickUI({ active: true, ox: clientX, oy: clientY, x: 0, y: 0 });
  };

  const handleJoystickMove = (e: React.TouchEvent<HTMLDivElement> | React.MouseEvent<HTMLDivElement>) => {
    if (!joystickRef.current.active) return;
    const clientX = 'touches' in e ? e.targetTouches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.targetTouches[0].clientY : (e as React.MouseEvent).clientY;
    const dx = clientX - joystickRef.current.originX;
    const dy = clientY - joystickRef.current.originY;
    const dist = Math.hypot(dx, dy);
    const maxRadius = 40;
    
    let nx = dx;
    let ny = dy;
    if (dist > maxRadius) {
      nx = (dx / dist) * maxRadius;
      ny = (dy / dist) * maxRadius;
    }
    
    joystickRef.current.x = nx / maxRadius;
    joystickRef.current.y = ny / maxRadius;
    setJoystickUI(prev => ({ ...prev, x: nx, y: ny }));
  };

  const handleJoystickEnd = () => {
    joystickRef.current = { active: false, originX: 0, originY: 0, x: 0, y: 0 };
    setJoystickUI({ active: false, ox: 0, oy: 0, x: 0, y: 0 });
  };

  const startGame = () => {
    setIsPlaying(true);
  };

  useEffect(() => {
    if (!isPlaying) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const confettis = Array.from({ length: 300 }).map(() => ({
      x: Math.random() * PITCH_WIDTH,
      y: Math.random() * PITCH_HEIGHT,
      size: Math.random() * 3 + 2,
      color: ['#FFFFFF', '#FFD700', '#1E90FF', '#FF4500', '#32CD32'][Math.floor(Math.random() * 5)]
    }));

    let animationFrameId: number;
    let matchTime = 0;
    
    // Initialize Game State
    const ball: Entity = { x: PITCH_WIDTH / 2, y: PITCH_HEIGHT / 2, vx: 0, vy: 0 };
    let homeScore = 0;
    let awayScore = 0;
    let homePossTicks = 0;
    let awayPossTicks = 0;
    let homeShots = 0;
    let awayShots = 0;
    let homePasses = 0;
    let awayPasses = 0;
    let lastTeamWithBall = null;

    // Pick top 5 players for a 5v5 match
    const homeStarting = [...homeTeam].sort((a,b) => b.rating - a.rating).slice(0, 5);
    const awayStarting = [...awayTeam].sort((a,b) => b.rating - a.rating).slice(0, 5);

    // Make sure we have a GK
    const mapToMatchPlayer = (p: FootballPlayer, index: number, isHome: boolean): MatchPlayer => {
      const isControlled = isManual && isHome && index === 1; // Control the best outfield player if manual
      const startX = isHome ? 200 + Math.random() * 100 : 600 - Math.random() * 100;
      const startY = 100 + index * 60;
      
      let speedFactor = 0.5;
      if (!isHome) {
        if (difficulty === 'EASY') speedFactor = 0.35;
        else if (difficulty === 'HARD') speedFactor = 0.7;
      }

      const expectedWage = Math.floor(p.value * 0.05);
      const isHappy = p.wage >= expectedWage;
      const moraleMultiplier = isHome ? (isHappy ? 1.2 : 0.8) : 1.0; // apply to home team based on wage

      return {
        x: p.position === 'GK' ? (isHome ? 20 : PITCH_WIDTH - 20) : startX,
        y: p.position === 'GK' ? PITCH_HEIGHT / 2 : startY,
        vx: 0,
        vy: 0,
        id: p.id,
        isHome,
        player: p,
        speed: (p.rating / 20 + 2) * speedFactor * moraleMultiplier,
        role: p.position === 'GK' || index === 0 ? 'GK' : 'OUTFIELD',
        isControlled,
        idx: index
      };
    };

    const players: MatchPlayer[] = [
      ...homeStarting.map((p, i) => mapToMatchPlayer(p, i, true)),
      ...awayStarting.map((p, i) => mapToMatchPlayer(p, i, false))
    ];

    let lastTime = performance.now();

    const resetPositions = () => {
      ball.x = PITCH_WIDTH / 2;
      ball.y = PITCH_HEIGHT / 2;
      ball.vx = 0;
      ball.vy = 0;
      players.forEach((p, i) => {
        p.vx = 0; p.vy = 0;
        if (p.role === 'GK') {
          p.x = p.isHome ? 20 : PITCH_WIDTH - 20;
          p.y = PITCH_HEIGHT / 2;
        } else {
          p.x = p.isHome ? 200 + Math.random()*50 : 600 - Math.random()*50;
          p.y = 100 + (i%5) * 50;
        }
      });
    };

    const update = (dt: number) => {
      // Stats sync
      if (Math.random() < 0.05) { // Throttle updates to UI
         const totalPoss = homePossTicks + awayPossTicks;
         setMatchStats({
            homePossession: totalPoss > 0 ? Math.round((homePossTicks / totalPoss) * 100) : 50,
            awayPossession: totalPoss > 0 ? Math.round((awayPossTicks / totalPoss) * 100) : 50,
            homeShots, awayShots, homePasses, awayPasses
         });
      }
      if (Math.random() < 0.0015 && celebrationTimer.current <= 0 && matchTime > 5 && matchTime < matchMinutes - 5) {
        const events = ['Falta Perigosa!', 'Impedimento!', 'Pênalti!', 'VAR: Analisando...', 'VAR: Analisando...'];
        const evt = events[Math.floor(Math.random() * events.length)];
        
        if (evt === 'VAR: Analisando...') {
           const varResults = ['VAR: Gol Anulado!', 'VAR: Pênalti Confirmado!', 'VAR: Sem Infração!'];
           const varRes = varResults[Math.floor(Math.random() * varResults.length)];
           setRefereeEvent(evt);
           celebrationTimer.current = 4000;
           resetPositions();
           
           setTimeout(() => {
              setRefereeEvent(varRes);
              if (varRes === 'VAR: Pênalti Confirmado!') {
                  if (Math.random() > 0.5) homeScore++; else awayScore++;
                  setScore({ home: homeScore, away: awayScore });
              }
           }, 2000);
        } else {
           setRefereeEvent(evt);
           celebrationTimer.current = 3000;
           resetPositions();
           if (evt === 'Pênalti!') {
              if (Math.random() > 0.5) homeScore++; else awayScore++;
              setScore({ home: homeScore, away: awayScore });
           }
        }
      }

      if (celebrationTimer.current > 0) {
        celebrationTimer.current -= dt;
        if (celebrationTimer.current <= 0) {
          setGoalCelebration(null);
          setRefereeEvent(null);
          resetPositions();
        }
        return; // Pause game logic during celebration
      }

      // 0.5 means a 90 min game takes 180 seconds real-time (slower pace)
      matchTime += (dt / 1000) * 0.5;
      setTime(Math.floor(matchTime));

      if (matchTime >= matchMinutes) {
        setIsPlaying(false);
        onMatchEnd({ homeScore, awayScore, opponentName });
        return;
      }

      // Ball Physics
      ball.x += ball.vx;
      ball.y += ball.vy;
      ball.vx *= 0.98; // friction
      ball.vy *= 0.98;

      // Wall collisions (bounce)
      if (ball.y < 0) { ball.y = 0; ball.vy *= -1; }
      if (ball.y > PITCH_HEIGHT) { ball.y = PITCH_HEIGHT; ball.vy *= -1; }
      
      // Goal logic
      if (ball.x < 0) {
        if (ball.y > GOAL_Y && ball.y < GOAL_Y + GOAL_HEIGHT) {
          awayScore++;
          setScore({ home: homeScore, away: awayScore });
          setGoalCelebration('AWAY');
          celebrationTimer.current = 3000;
          return;
        } else {
          ball.x = 0; ball.vx *= -1;
        }
      }
      if (ball.x > PITCH_WIDTH) {
        if (ball.y > GOAL_Y && ball.y < GOAL_Y + GOAL_HEIGHT) {
          homeScore++;
          setScore({ home: homeScore, away: awayScore });
          setGoalCelebration('HOME');
          celebrationTimer.current = 3000;
          return;
        } else {
          ball.x = PITCH_WIDTH; ball.vx *= -1;
        }
      }

      // Player Logic
      
      // Handle Pass
      if (keys.current['pass']) {
        let ballCarrier = players.find(p => Math.hypot(ball.x - p.x, ball.y - p.y) < PLAYER_RADIUS + BALL_RADIUS + 5);
        if (ballCarrier) {
          if (ballCarrier.isControlled) {
            // User passing forward
            if (ballCarrier.isHome) homePasses++; else awayPasses++;
            ball.x = ballCarrier.x + (ballCarrier.isHome ? 25 : -25);
            ball.vx = ballCarrier.isHome ? 12 : -12;
            ball.vy = (Math.random() - 0.5) * 4;
          } else if (ballCarrier.isHome) {
            // Teammate passing to user
            const userPlayer = players.find(p => p.isControlled);
            if (userPlayer) {
              const dx = userPlayer.x - ballCarrier.x;
              const dy = userPlayer.y - ballCarrier.y;
              const dist = Math.hypot(dx, dy);
              if (dist > 0) {
                if (ballCarrier.isHome) homePasses++; else awayPasses++;
                ball.vx = (dx / dist) * 12;
                ball.vy = (dy / dist) * 12;
                ball.x = ballCarrier.x + (dx / dist) * 25;
                ball.y = ballCarrier.y + (dy / dist) * 25;
              }
            }
          }
        }
        keys.current['pass'] = false; // Reset to prevent spam
      }

      players.forEach(p => {
        const distToBall = Math.hypot(ball.x - p.x, ball.y - p.y);
        const hasBall = distToBall < PLAYER_RADIUS + BALL_RADIUS + 5;
        if (hasBall) {
           if (p.isHome) homePossTicks++; else awayPossTicks++;
           if (lastTeamWithBall !== (p.isHome ? 'HOME' : 'AWAY')) {
               lastTeamWithBall = p.isHome ? 'HOME' : 'AWAY';
           }
        }

        if (p.isControlled) {
          // Manual Control
          p.vx = 0; p.vy = 0;
          
          if (joystickRef.current.active) {
            p.vx = joystickRef.current.x * p.speed;
            p.vy = joystickRef.current.y * p.speed;
          } else {
            if (keys.current['ArrowUp'] || keys.current['w']) p.vy = -p.speed;
            if (keys.current['ArrowDown'] || keys.current['s']) p.vy = p.speed;
            if (keys.current['ArrowLeft'] || keys.current['a']) p.vx = -p.speed;
            if (keys.current['ArrowRight'] || keys.current['d']) p.vx = p.speed;
          }

          if (hasBall) {
            ball.x = p.x + (p.vx > 0 ? 10 : p.vx < 0 ? -10 : 0);
            ball.y = p.y + (p.vy > 0 ? 10 : p.vy < 0 ? -10 : 0);
            ball.vx = p.vx;
            ball.vy = p.vy;

            // Shoot/Pass
            if (keys.current[' ']) {
              if (p.isHome) homeShots++; else awayShots++;
              ball.x = p.x + (p.isHome ? 25 : -25); // Move ball out of possession radius
              ball.vx = p.isHome ? 15 : -15; // Shoot towards opponent goal
              ball.vy = (Math.random() - 0.5) * 5;
            }
          }
        } else {
          // AI Control
          if (p.role === 'GK') {
            // Goalkeeper AI
            const targetX = p.isHome ? 20 : PITCH_WIDTH - 20;
            let targetY = ball.y;
            // clamp targetY to goal area
            targetY = Math.max(GOAL_Y, Math.min(GOAL_Y + GOAL_HEIGHT, targetY));
            
            p.x += (targetX - p.x) * 0.1;
            p.y += (targetY - p.y) * 0.1;
            
            // clear ball if close
            if (hasBall) {
              ball.vx = p.isHome ? 10 : -10;
              ball.vy = (Math.random() - 0.5) * 10;
            }
          } else {
            // Outfield AI
            if (hasBall) {
              const targetGoalX = p.isHome ? PITCH_WIDTH : 0;
              const targetGoalY = PITCH_HEIGHT / 2;
              const angle = Math.atan2(targetGoalY - p.y, targetGoalX - p.x);
              
              p.vx = Math.cos(angle) * p.speed * 0.8; 
              p.vy = Math.sin(angle) * p.speed * 0.8;
              
              ball.x = p.x + Math.cos(angle) * 12;
              ball.y = p.y + Math.sin(angle) * 12;
              ball.vx = p.vx;
              ball.vy = p.vy;
              
              // Shoot if close to goal
              const distToGoal = Math.abs(p.x - targetGoalX);
              if (distToGoal < 200) {
                 if (p.isHome) homeShots++; else awayShots++;
                 ball.x = p.x + (p.isHome ? 25 : -25);
                 ball.vx = p.isHome ? 15 : -15;
                 ball.vy = (targetGoalY - p.y) * 0.05 + (Math.random() - 0.5) * 5;
                 // Stop moving for a moment after shooting
                 p.vx = 0; p.vy = 0;
              }
            } else {
              // Better AI: Don't just flock to the ball
              let teamHasBall = false;
              let teammateWithBall: MatchPlayer | null = null;
              players.filter(tp => tp.isHome === p.isHome).forEach(tp => {
                 if (Math.hypot(ball.x - tp.x, ball.y - tp.y) < 20) {
                   teamHasBall = true;
                   teammateWithBall = tp;
                 }
              });

              if (teamHasBall && teammateWithBall) {
                // Move forward, spread out
                const targetX = p.isHome ? Math.min(PITCH_WIDTH - 50, teammateWithBall.x + 100) : Math.max(50, teammateWithBall.x - 100);
                const targetY = (PITCH_HEIGHT / 4) * (p.idx % 4 + 0.5); // Spread across the pitch
                
                p.vx += (targetX - p.x) * 0.01;
                p.vy += (targetY - p.y) * 0.01;
                
                // Limit to speed
                const mag = Math.hypot(p.vx, p.vy);
                if (mag > p.speed * 0.7) {
                  p.vx = (p.vx / mag) * p.speed * 0.7;
                  p.vy = (p.vy / mag) * p.speed * 0.7;
                }
              } else {
                // Opponent has ball or ball is loose
                let isClosest = true;
                players.filter(tp => tp.isHome === p.isHome && tp.role !== 'GK').forEach(tp => {
                   if (Math.hypot(ball.x - tp.x, ball.y - tp.y) < Math.hypot(ball.x - p.x, ball.y - p.y)) {
                      isClosest = false;
                   }
                });

                if (isClosest) {
                   // Closest player presses the ball
                   const dist = Math.hypot(ball.x - p.x, ball.y - p.y);
                   if (dist > 5) {
                       const angle = Math.atan2(ball.y - p.y, ball.x - p.x);
                       p.vx = Math.cos(angle) * p.speed;
                       p.vy = Math.sin(angle) * p.speed;
                   } else {
                       p.vx *= 0.5; p.vy *= 0.5;
                   }
                } else {
                   // Others fall back or mark
                   const targetX = p.isHome ? Math.max(100, ball.x - 200) : Math.min(PITCH_WIDTH - 100, ball.x + 200);
                   const targetY = Math.max(50, Math.min(PITCH_HEIGHT - 50, ball.y + ((p.idx % 3) - 1) * 100)); // Spread around ball Y
                   
                   p.vx += (targetX - p.x) * 0.01;
                   p.vy += (targetY - p.y) * 0.01;
                   const mag = Math.hypot(p.vx, p.vy);
                   if (mag > p.speed * 0.6) {
                     p.vx = (p.vx / mag) * p.speed * 0.6;
                     p.vy = (p.vy / mag) * p.speed * 0.6;
                   }
                }
              }
            }
          }
        }

        // Apply movement and boundaries
        p.x += p.vx;
        p.y += p.vy;
        p.x = Math.max(0, Math.min(PITCH_WIDTH, p.x));
        p.y = Math.max(0, Math.min(PITCH_HEIGHT, p.y));
      });

    };

    const draw = () => {
      // Clear Pitch - Detailed Grass Pattern
      ctx.fillStyle = '#2d5a27'; // Darker green base
      ctx.fillRect(0, 0, PITCH_WIDTH, PITCH_HEIGHT);
      
      // Draw grass stripes
      ctx.fillStyle = '#346b2d'; // Lighter green stripe
      const stripeWidth = PITCH_WIDTH / 10;
      for (let i = 0; i < 10; i++) {
        if (i % 2 === 0) {
          ctx.fillRect(i * stripeWidth, 0, stripeWidth, PITCH_HEIGHT);
        }
      }

      // Draw confetti
      confettis.forEach(c => {
        ctx.fillStyle = c.color;
        ctx.fillRect(c.x, c.y, c.size, c.size);
      });

      // Draw crowd stands top and bottom (simulated outside pitch area, but we'll draw borders)
      ctx.fillStyle = '#1e293b'; // Slate background for stands
      ctx.fillRect(0, 0, PITCH_WIDTH, 20); // Top stand border
      ctx.fillRect(0, PITCH_HEIGHT - 20, PITCH_WIDTH, 20); // Bottom stand border
      
      // Draw some fake fans (colorful dots) in the stands
      for (let i=0; i<100; i++) {
        ctx.fillStyle = ['#ef4444', '#3b82f6', '#eab308', '#ffffff'][Math.floor(Math.random() * 4)];
        ctx.fillRect(Math.random() * PITCH_WIDTH, Math.random() * 16, 2, 2);
        ctx.fillRect(Math.random() * PITCH_WIDTH, PITCH_HEIGHT - 16 + Math.random() * 16, 2, 2);
      }

      // Pitch markings
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      // Boundaries
      ctx.strokeRect(0, 0, PITCH_WIDTH, PITCH_HEIGHT);
      // Center line
      ctx.moveTo(PITCH_WIDTH/2, 0); ctx.lineTo(PITCH_WIDTH/2, PITCH_HEIGHT);
      // Center circle
      ctx.arc(PITCH_WIDTH/2, PITCH_HEIGHT/2, 50, 0, Math.PI * 2);
      // Penalty boxes
      ctx.strokeRect(0, GOAL_Y - 50, 100, GOAL_HEIGHT + 100);
      ctx.strokeRect(PITCH_WIDTH - 100, GOAL_Y - 50, 100, GOAL_HEIGHT + 100);
      ctx.stroke();

      // Goals
      ctx.fillStyle = '#cbd5e1'; // Net color
      ctx.fillRect(0, GOAL_Y, 20, GOAL_HEIGHT);
      ctx.fillRect(PITCH_WIDTH - 20, GOAL_Y, 20, GOAL_HEIGHT);
      // Goal posts
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(20, GOAL_Y, 4, GOAL_HEIGHT);
      ctx.fillRect(PITCH_WIDTH - 24, GOAL_Y, 4, GOAL_HEIGHT);

      // Draw Players
      players.forEach(p => {
        ctx.fillStyle = p.isHome ? '#3b82f6' : '#ef4444'; // Blue vs Red
        if (p.role === 'GK') ctx.fillStyle = p.isHome ? '#1e3a8a' : '#7f1d1d'; // Darker for GK
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, PLAYER_RADIUS, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = p.isControlled ? '#fbbf24' : '#000'; // Yellow highlight if controlled
        ctx.lineWidth = p.isControlled ? 3 : 1;
        ctx.stroke();
      });

      // Draw Ball
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, BALL_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const loop = (currentTime: number) => {
      const dt = currentTime - lastTime;
      lastTime = currentTime;
      
      update(dt);
      draw();

      if (matchTime < matchMinutes) {
        animationFrameId = requestAnimationFrame(loop);
      }
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isPlaying, homeTeam, awayTeam, isManual, onMatchEnd]);

  return (
    <div className="flex flex-col items-center justify-center h-full bg-gray-900 p-4 relative overflow-hidden">
      <div className="w-full max-w-[800px] mb-2 flex flex-col gap-2 z-10">
        <div className="flex justify-between text-white text-2xl font-bold font-mono">
          <div className="text-green-400">{homeName || 'HOME'} {score.home}</div>
          <div>TIME: {time}'</div>
          <div className="text-red-400">{score.away} {opponentName || 'AWAY'}</div>
        </div>
        <div className="flex justify-between text-xs text-gray-300 font-mono bg-black/30 p-2 rounded">
          <div className="flex flex-col items-center">
            <span>Posse: {matchStats.homePossession}%</span>
            <span>Chutes: {matchStats.homeShots}</span>
            <span>Passes: {matchStats.homePasses}</span>
          </div>
          <div className="flex flex-col items-center font-bold text-yellow-500 justify-center text-[10px] uppercase">
            <span>Estatísticas da Partida</span>
          </div>
          <div className="flex flex-col items-center">
            <span>Posse: {matchStats.awayPossession}%</span>
            <span>Chutes: {matchStats.awayShots}</span>
            <span>Passes: {matchStats.awayPasses}</span>
          </div>
        </div>
      </div>
      
      <div className="relative w-full max-w-[800px] aspect-[2/1] bg-green-800 shadow-2xl rounded-lg overflow-hidden flex-1 min-h-0 flex items-center justify-center">
        <canvas 
          ref={canvasRef}
          width={PITCH_WIDTH} 
          height={PITCH_HEIGHT}
          className="w-full h-auto object-contain bg-green-800"
        />

        {refereeEvent && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-30 pointer-events-none">
            <div className="text-center animate-pulse">
              <div className="text-5xl md:text-7xl font-black text-white drop-shadow-[0_5px_5px_rgba(0,0,0,0.8)] tracking-widest" style={{ fontFamily: 'monospace' }}>
                {refereeEvent}
              </div>
              <div className="text-xl md:text-2xl font-bold mt-4 uppercase text-yellow-400">
                Decisão do Árbitro
              </div>
            </div>
          </div>
        )}

        {goalCelebration && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-30 pointer-events-none">
            <div className="text-center animate-[bounce_1s_infinite]">
              <div className="text-7xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 to-yellow-600 drop-shadow-[0_5px_5px_rgba(0,0,0,0.8)] tracking-widest" style={{ fontFamily: 'monospace' }}>
                GOOOOL!
              </div>
              <div className={`text-2xl md:text-4xl font-bold mt-4 uppercase tracking-widest ${goalCelebration === 'HOME' ? 'text-green-400' : 'text-red-400'}`}>
                {goalCelebration === 'HOME' ? 'SEU TIME' : opponentName}
              </div>
            </div>
          </div>
        )}

        {!isPlaying && time === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <button 
              onClick={startGame}
              className="bg-green-600 hover:bg-green-500 text-white text-2xl font-bold px-8 py-4 rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all uppercase"
            >
              Iniciar Partida
            </button>
          </div>
          </div>
        )}
        {!isPlaying && time >= matchMinutes && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80 flex-col">
            <div className="text-white text-4xl mb-4 font-black">FIM DE JOGO</div>
            <div className="text-white text-3xl mb-8 font-bold bg-slate-800 px-6 py-4 rounded-lg shadow-lg">
              <span className="text-green-400">SEU TIME {score.home}</span> - <span className="text-red-400">{score.away} {opponentName}</span>
            </div>
            <button 
              onClick={() => onMatchEnd({ homeScore: score.home, awayScore: score.away, opponentName })}
              className="bg-yellow-500 hover:bg-yellow-400 text-black font-black text-xl px-8 py-4 rounded-xl shadow-[0_4px_15px_rgba(0,0,0,0.5)] border-b-4 border-yellow-700 active:border-b-0 active:translate-y-1 transition-all uppercase"
            >
              CONTINUAR
            </button>
          </div>
        )}
      </div>

      {isManual && isPlaying && (
        <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
          {/* Joystick Area */}
          <div 
            className="absolute bottom-8 left-8 w-32 h-32 bg-white/10 rounded-full border border-white/20 pointer-events-auto touch-none shadow-xl backdrop-blur-sm"
            onMouseDown={handleJoystickStart}
            onMouseMove={handleJoystickMove}
            onMouseUp={handleJoystickEnd}
            onMouseLeave={handleJoystickEnd}
            onTouchStart={handleJoystickStart}
            onTouchMove={handleJoystickMove}
            onTouchEnd={handleJoystickEnd}
            onTouchCancel={handleJoystickEnd}
          >
            <div 
              className="absolute top-1/2 left-1/2 w-12 h-12 bg-white/50 rounded-full shadow-lg transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{
                transform: `translate(calc(-50% + ${joystickUI.x}px), calc(-50% + ${joystickUI.y}px))`
              }}
            />
          </div>

          {/* Shoot Button */}
          <button 
            className="absolute bottom-12 right-6 w-20 h-20 bg-red-600 rounded-full text-white font-black text-sm pointer-events-auto touch-none shadow-[0_8px_0_#991b1b] active:shadow-[0_2px_0_#991b1b] active:translate-y-[6px] flex items-center justify-center transition-all select-none"
            onMouseDown={() => keys.current[' '] = true}
            onMouseUp={() => keys.current[' '] = false}
            onMouseLeave={() => keys.current[' '] = false}
            onTouchStart={(e) => { e.preventDefault(); keys.current[' '] = true; }}
            onTouchEnd={(e) => { e.preventDefault(); keys.current[' '] = false; }}
            onTouchCancel={(e) => { e.preventDefault(); keys.current[' '] = false; }}
          >
            CHUTAR
          </button>

          {/* Pass Button */}
          <button 
            className="absolute bottom-36 right-16 w-16 h-16 bg-green-600 rounded-full text-white font-black text-xs pointer-events-auto touch-none shadow-[0_6px_0_#1e3a8a] active:shadow-[0_2px_0_#1e3a8a] active:translate-y-[4px] flex items-center justify-center transition-all select-none"
            onMouseDown={() => keys.current['pass'] = true}
            onMouseUp={() => keys.current['pass'] = false}
            onMouseLeave={() => keys.current['pass'] = false}
            onTouchStart={(e) => { e.preventDefault(); keys.current['pass'] = true; }}
            onTouchEnd={(e) => { e.preventDefault(); keys.current['pass'] = false; }}
            onTouchCancel={(e) => { e.preventDefault(); keys.current['pass'] = false; }}
          >
            PASSE
          </button>
        </div>
      )}
      
      {isManual && !isPlaying && time === 0 && (
         <div className="text-white mt-4 text-xs text-center opacity-70 absolute bottom-4 w-full px-4">
          Use o joystick virtual à esquerda para mover e os botões à direita para chutar ou pedir passe.
        </div>
      )}
    </div>
  );
};
