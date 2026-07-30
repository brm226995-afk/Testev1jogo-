import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { MatchResult } from '../types';
import { Filter, Eye, Activity, Award, Flame } from 'lucide-react';

export interface PitchEvent {
  id: string;
  time: number;
  type: 'GOAL' | 'YELLOW_CARD' | 'RED_CARD' | 'INJURY' | 'SHOT';
  player: string;
  team: string;
  x: number; // 0 to 100%
  y: number; // 0 to 100%
  description: string;
}

interface PitchVisualizationProps {
  matchResult: MatchResult;
  homeTeamName?: string;
  awayTeamName?: string;
}

export const PitchVisualization: React.FC<PitchVisualizationProps> = ({
  matchResult,
  homeTeamName = 'Seu Time',
  awayTeamName = 'Adversário'
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [selectedEventType, setSelectedEventType] = useState<string>('ALL');
  const [selectedEvent, setSelectedEvent] = useState<PitchEvent | null>(null);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);

  // Parse or fallback generate pitch events from matchResult
  const events: PitchEvent[] = React.useMemo(() => {
    if (matchResult.events && matchResult.events.length > 0) {
      return matchResult.events.map((evt, idx) => ({
        id: `evt-${idx}-${evt.time}`,
        time: evt.time,
        type: evt.type as any,
        player: evt.player,
        team: evt.description.includes(awayTeamName) ? awayTeamName : homeTeamName,
        x: evt.description.includes(awayTeamName) 
          ? Math.floor(Math.random() * 40) + 50  // Attack toward home
          : Math.floor(Math.random() * 40) + 10, // Attack toward away
        y: Math.floor(Math.random() * 80) + 10,
        description: evt.description
      }));
    }

    // Default generator if result has no events
    const generated: PitchEvent[] = [];
    const oppName = matchResult.opponentName || awayTeamName;

    // Goals
    for (let i = 0; i < matchResult.homeScore; i++) {
      generated.push({
        id: `goal-home-${i}`,
        time: Math.floor(Math.random() * 80) + 10,
        type: 'GOAL',
        player: 'Atacante do ' + homeTeamName,
        team: homeTeamName,
        x: Math.floor(Math.random() * 15) + 80, // Near away goal
        y: Math.floor(Math.random() * 50) + 25,
        description: `GOLAAAAÇO do ${homeTeamName}! Finalização certeira no canto.`
      });
    }

    for (let i = 0; i < matchResult.awayScore; i++) {
      generated.push({
        id: `goal-away-${i}`,
        time: Math.floor(Math.random() * 80) + 10,
        type: 'GOAL',
        player: 'Atacante do ' + oppName,
        team: oppName,
        x: Math.floor(Math.random() * 15) + 5, // Near home goal
        y: Math.floor(Math.random() * 50) + 25,
        description: `GOL do ${oppName}! Bola na rede após jogada rápida.`
      });
    }

    // Key Shots
    const shotCount = Math.floor(Math.random() * 4) + 3;
    for (let i = 0; i < shotCount; i++) {
      const isHome = i % 2 === 0;
      generated.push({
        id: `shot-${i}`,
        time: Math.floor(Math.random() * 85) + 5,
        type: 'SHOT',
        player: isHome ? 'Meia do ' + homeTeamName : 'Atacante do ' + oppName,
        team: isHome ? homeTeamName : oppName,
        x: isHome ? Math.floor(Math.random() * 25) + 65 : Math.floor(Math.random() * 25) + 10,
        y: Math.floor(Math.random() * 60) + 20,
        description: `Chute perigoso defendido pelo goleiro!`
      });
    }

    // Yellow / Red Cards
    generated.push({
      id: `yellow-1`,
      time: Math.floor(Math.random() * 60) + 15,
      type: 'YELLOW_CARD',
      player: 'Volante do ' + homeTeamName,
      team: homeTeamName,
      x: Math.floor(Math.random() * 50) + 25,
      y: Math.floor(Math.random() * 70) + 15,
      description: `Cartão Amarelo por carrinho perigoso no meio campo.`
    });

    if (Math.random() > 0.6) {
      generated.push({
        id: `red-1`,
        time: Math.floor(Math.random() * 40) + 50,
        type: 'RED_CARD',
        player: 'Zagueiro do ' + oppName,
        team: oppName,
        x: Math.floor(Math.random() * 30) + 60,
        y: Math.floor(Math.random() * 60) + 20,
        description: `CARTÃO VERMELHO! Falta dura interrompendo ataque promissor.`
      });
    }

    // Injury
    if (Math.random() > 0.5) {
      generated.push({
        id: `injury-1`,
        time: Math.floor(Math.random() * 70) + 10,
        type: 'INJURY',
        player: 'Lateral do ' + homeTeamName,
        team: homeTeamName,
        x: Math.floor(Math.random() * 60) + 20,
        y: Math.floor(Math.random() * 80) + 10,
        description: `Atendimento médico para lesão muscular no gramado.`
      });
    }

    return generated.sort((a, b) => a.time - b.time);
  }, [matchResult, homeTeamName, awayTeamName]);

  const filteredEvents = events.filter(e => {
    if (selectedEventType === 'ALL') return true;
    return e.type === selectedEventType;
  });

  // Render Pitch & Events with D3
  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear previous drawing

    const width = 800;
    const height = 500;
    const margin = { top: 25, right: 25, bottom: 25, left: 25 };
    const pitchWidth = width - margin.left - margin.right;
    const pitchHeight = height - margin.top - margin.bottom;

    // Root Group
    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    // Pitch Background (Clean Light Green Lawn pattern)
    g.append('rect')
      .attr('width', pitchWidth)
      .attr('height', pitchHeight)
      .attr('rx', 12)
      .attr('fill', '#10b981') // Light emerald green
      .attr('stroke', '#059669')
      .attr('stroke-width', 4);

    // Grass Stripes
    const stripeCount = 10;
    const stripeW = pitchWidth / stripeCount;
    for (let i = 0; i < stripeCount; i += 2) {
      g.append('rect')
        .attr('x', i * stripeW)
        .attr('y', 0)
        .attr('width', stripeW)
        .attr('height', pitchHeight)
        .attr('fill', '#34d399') // Slightly lighter green
        .attr('opacity', 0.25);
    }

    // Pitch Lines & Markings (Crisp white lines)
    const lineGroup = g.append('g').attr('stroke', '#ffffff').attr('stroke-width', 2.5).attr('fill', 'none');

    // Boundary Line
    lineGroup.append('rect').attr('x', 0).attr('y', 0).attr('width', pitchWidth).attr('height', pitchHeight);

    // Halfway Line
    lineGroup.append('line').attr('x1', pitchWidth / 2).attr('y1', 0).attr('x2', pitchWidth / 2).attr('y2', pitchHeight);

    // Center Circle
    lineGroup.append('circle').attr('cx', pitchWidth / 2).attr('cy', pitchHeight / 2).attr('r', 60);

    // Center Spot
    g.append('circle').attr('cx', pitchWidth / 2).attr('cy', pitchHeight / 2).attr('r', 4).attr('fill', '#ffffff');

    // Penalty Area Left
    lineGroup.append('rect').attr('x', 0).attr('y', pitchHeight / 2 - 110).attr('width', 130).attr('height', 220);
    // Goal Area Left
    lineGroup.append('rect').attr('x', 0).attr('y', pitchHeight / 2 - 50).attr('width', 45).attr('height', 100);
    // Penalty Spot Left
    g.append('circle').attr('cx', 90).attr('cy', pitchHeight / 2).attr('r', 3.5).attr('fill', '#ffffff');

    // Penalty Area Right
    lineGroup.append('rect').attr('x', pitchWidth - 130).attr('y', pitchHeight / 2 - 110).attr('width', 130).attr('height', 220);
    // Goal Area Right
    lineGroup.append('rect').attr('x', pitchWidth - 45).attr('y', pitchHeight / 2 - 50).attr('width', 45).attr('height', 100);
    // Penalty Spot Right
    g.append('circle').attr('cx', pitchWidth - 90).attr('cy', pitchHeight / 2).attr('r', 3.5).attr('fill', '#ffffff');

    // Goal Nets
    g.append('rect').attr('x', -15).attr('y', pitchHeight / 2 - 40).attr('width', 15).attr('height', 80).attr('fill', '#e2e8f0').attr('stroke', '#ffffff').attr('stroke-width', 2);
    g.append('rect').attr('x', pitchWidth).attr('y', pitchHeight / 2 - 40).attr('width', 15).attr('height', 80).attr('fill', '#e2e8f0').attr('stroke', '#ffffff').attr('stroke-width', 2);

    // D3 Scales for Event Placement
    const xScale = d3.scaleLinear().domain([0, 100]).range([15, pitchWidth - 15]);
    const yScale = d3.scaleLinear().domain([0, 100]).range([15, pitchHeight - 15]);

    // Optional Density Heatmap Circles if enabled
    if (showHeatmap && filteredEvents.length > 0) {
      const heatGroup = g.append('g').attr('class', 'heatmap-layer');

      filteredEvents.forEach(evt => {
        const cx = xScale(evt.x);
        const cy = yScale(evt.y);

        // Soft Radial Glow
        heatGroup.append('circle')
          .attr('cx', cx)
          .attr('cy', cy)
          .attr('r', 45)
          .attr('fill', evt.type === 'GOAL' ? '#f59e0b' : evt.type === 'RED_CARD' ? '#ef4444' : '#10b981')
          .attr('opacity', 0.22)
          .style('filter', 'blur(8px)');
      });
    }

    // Event Group
    const eventGroup = g.append('g').attr('class', 'events-layer');

    // Helper functions for event colors & icons
    const getEventColor = (type: string) => {
      switch (type) {
        case 'GOAL': return '#f59e0b'; // Amber Gold
        case 'YELLOW_CARD': return '#eab308'; // Yellow
        case 'RED_CARD': return '#ef4444'; // Red
        case 'INJURY': return '#06b6d4'; // Cyan
        case 'SHOT': return '#3b82f6'; // Blue
        default: return '#10b981';
      }
    };

    const getEventSymbol = (type: string) => {
      switch (type) {
        case 'GOAL': return '⚽';
        case 'YELLOW_CARD': return '🟨';
        case 'RED_CARD': return '🟥';
        case 'INJURY': return '🏥';
        case 'SHOT': return '🎯';
        default: return '📍';
      }
    };

    // Plot each event with D3 enter animation
    const eventNodes = eventGroup
      .selectAll('.event-node')
      .data(filteredEvents, (d: any) => d.id)
      .enter()
      .append('g')
      .attr('class', 'event-node')
      .attr('transform', d => `translate(${xScale(d.x)}, ${yScale(d.y)})`)
      .style('cursor', 'pointer')
      .on('click', (event, d) => {
        setSelectedEvent(d);
      });

    // Pulsing Outer Ring
    eventNodes
      .append('circle')
      .attr('r', 18)
      .attr('fill', d => getEventColor(d.type))
      .attr('opacity', 0.3)
      .append('animate')
      .attr('attributeName', 'r')
      .attr('values', '14;24;14')
      .attr('dur', '2s')
      .attr('repeatCount', 'indefinite');

    // Main Circle Marker
    eventNodes
      .append('circle')
      .attr('r', 14)
      .attr('fill', '#ffffff')
      .attr('stroke', d => getEventColor(d.type))
      .attr('stroke-width', 3)
      .attr('shadow', '0 4px 6px rgba(0,0,0,0.1)');

    // Text Emoji / Icon inside Marker
    eventNodes
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('font-size', '13px')
      .text(d => getEventSymbol(d.type));

    // Time Label Badge below marker
    eventNodes
      .append('rect')
      .attr('x', -14)
      .attr('y', 16)
      .attr('width', 28)
      .attr('height', 14)
      .attr('rx', 4)
      .attr('fill', '#0f172a');

    eventNodes
      .append('text')
      .attr('x', 0)
      .attr('y', 26)
      .attr('text-anchor', 'middle')
      .attr('font-size', '9px')
      .attr('font-weight', 'bold')
      .attr('fill', '#ffffff')
      .text(d => `${d.time}'`);

  }, [filteredEvents, showHeatmap]);

  return (
    <div className="bg-white p-5 sm:p-6 rounded-3xl border border-emerald-100 shadow-xl text-slate-900 my-4" ref={containerRef}>
      {/* Title & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
              <Activity size={20} />
            </span>
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">
              Mapa do Gramado 2D (Visualização D3)
            </h3>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Mapeamento dos eventos mais importantes da partida (gols, cartões, lesões e finalizações) em tempo real.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`px-3 py-1.5 rounded-xl font-bold text-xs uppercase transition-all flex items-center gap-1.5 border ${
              showHeatmap 
                ? 'bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-600/20' 
                : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
            }`}
          >
            <Flame size={14} /> Heatmap {showHeatmap ? 'Ativo' : 'Inativo'}
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-3 scrollbar-none">
        <span className="text-xs font-bold text-slate-400 uppercase mr-1 flex items-center gap-1 shrink-0">
          <Filter size={14} /> Filtro:
        </span>

        {[
          { key: 'ALL', label: 'Todos os Eventos' },
          { key: 'GOAL', label: '⚽ Gols' },
          { key: 'SHOT', label: '🎯 Finalizações' },
          { key: 'YELLOW_CARD', label: '🟨 Cartões Amarelos' },
          { key: 'RED_CARD', label: '🟥 Cartões Vermelhos' },
          { key: 'INJURY', label: '🏥 Lesões' },
        ].map(filter => (
          <button
            key={filter.key}
            onClick={() => setSelectedEventType(filter.key)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase transition-all whitespace-nowrap ${
              selectedEventType === filter.key
                ? 'bg-slate-900 text-white shadow-md'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* SVG Canvas Container */}
      <div className="relative w-full overflow-hidden bg-slate-900 rounded-2xl p-2 sm:p-4 shadow-inner border border-slate-200">
        <svg
          ref={svgRef}
          viewBox="0 0 800 500"
          className="w-full h-auto max-h-[480px] object-contain drop-shadow-md"
        />

        {/* Floating Tooltip / Event Detail Card */}
        {selectedEvent && (
          <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-sm bg-slate-950/95 text-white p-4 rounded-2xl border border-emerald-500/50 shadow-2xl backdrop-blur-md animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center mb-1">
              <span className="bg-emerald-500 text-slate-950 text-[10px] font-black uppercase px-2 py-0.5 rounded-full">
                {selectedEvent.time}' Minuto
              </span>
              <button
                onClick={() => setSelectedEvent(null)}
                className="text-slate-400 hover:text-white text-xs font-bold px-1"
              >
                ✕
              </button>
            </div>
            <div className="font-extrabold text-sm text-yellow-400 mb-0.5">
              {selectedEvent.player} ({selectedEvent.team})
            </div>
            <p className="text-xs text-slate-300 font-medium">
              {selectedEvent.description}
            </p>
          </div>
        )}
      </div>

      {/* Events Summary Legend Bar */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 font-medium">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5"><span className="text-base">⚽</span> Gols</span>
          <span className="flex items-center gap-1.5"><span className="text-base">🎯</span> Chutes</span>
          <span className="flex items-center gap-1.5"><span className="text-base">🟨</span> Cartões</span>
          <span className="flex items-center gap-1.5"><span className="text-base">🏥</span> Atendimentos</span>
        </div>

        <div className="text-slate-400 text-[11px] font-semibold">
          Clique nos ícones no gramado para detalhes do minuto.
        </div>
      </div>
    </div>
  );
};
