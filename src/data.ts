import { FootballPlayer, Position, LeagueTeam } from './types';

const firstNames = ['Alex', 'Ben', 'Chris', 'David', 'Eric', 'Frank', 'George', 'Harry', 'Ivan', 'Jack', 'Kevin', 'Liam', 'Mike', 'Nick', 'Oscar', 'Paul', 'Quinn', 'Ryan', 'Sam', 'Tom', 'Ulysses', 'Victor', 'Will', 'Xavier', 'Yuri', 'Zack'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'];

export const generatePlayer = (ratingBase: number = 50, position?: Position, ageBase?: number): FootballPlayer => {
  const pos = position || (['GK', 'DEF', 'MID', 'ATK'] as Position[])[Math.floor(Math.random() * 4)];
  const rating = Math.max(1, Math.min(99, Math.floor(ratingBase + (Math.random() * 20 - 10))));
  const value = Math.floor(Math.pow(rating, 2.5) * 10);
  const wage = Math.floor(value * 0.05);
  const age = Math.floor((ageBase || 20) + Math.random() * 10);

  return {
    id: Math.random().toString(36).substring(2, 9),
    name: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
    position: pos,
    rating,
    age,
    value,
    wage,
    trainedThisMatch: false
  };
};

export const generateInitialSquad = (): FootballPlayer[] => {
  return [
    generatePlayer(60, 'GK'),
    generatePlayer(65, 'DEF'),
    generatePlayer(62, 'DEF'),
    generatePlayer(68, 'MID'),
    generatePlayer(64, 'MID'),
    generatePlayer(70, 'ATK'),
    generatePlayer(55, 'ATK'), // sub
    generatePlayer(58, 'MID'), // sub
  ];
};


export const fictionalCopaTeams = [
  "XV de Jau", "Ferroviária Locomotiva", "Tuna Luso Águia", "Moto Club Papão",
  "Nacional Borba Gato", "Rio Branco Capa-Preta", "Caxias Grená", "Brasil de Pelotas",
  "Ypiranga Canarinho", "Volta Redonda Voltaço", "Bangu Castor", "Treze Galo",
  "Botafogo Pantera", "Gama Periquito", "Brasiliense Jacaré", "Sergipe Gipão",
  "Confiança Dragão", "Sampaio Corrêa Tubarão", "Manaus Gavião", "São Raimundo Tufão",
  "Paysandu Lobo", "Remo Leão", "Vitória das Tabocas", "Santa Cruz Cobra Coral"
];

export const fictionalBrazilianTeams = [
  "Coringão FC", "Mengo Regatas", "Sociedade Alviverde", "Tricolor Paulista",
  "Imortal Tricolor", "Colorado SC", "Raposa Azul", "Galo Forte",
  "Almirante da Colina", "Laranjeiras FC", "Estrela Solitária", "Peixe Litoral",
  "Furacão PR", "Esquadrão Baiano", "Leão do Pici", "Vozão Nordeste",
  "Braga Bull", "Esmeraldino Goiano", "Coxa Branca", "Leão da Barra"
];

export const fictionalBrazilianTeamsB = [
  "Macaca Paulista", "Bugre Campinas", "Xavante Sul", "Galo Carijó",
  "Tigre Goiano", "Tubarão do Norte", "Fantasma Operário", "Índio Condá",
  "Leão da Ilha", "Timbu Pernambucano", "Cobra Coral", "Gavião Carcará",
  "Papão da Curuzu", "Leão Azul", "Dragão Goiano", "Tricolor de Aço",
  "Galo da Pajuçara", "Azulão Mutange", "Tubarão Londrina", "Tigre do Vale"
];

export const generateLeague = (): LeagueTeam[] => {
  const leagueA = fictionalBrazilianTeams.map(name => ({
    name, points: 0, played: 0, wins: 0, draws: 0, losses: 0, tier: 'A' as const
  }));
  const leagueB = fictionalBrazilianTeamsB.map(name => ({
    name, points: 0, played: 0, wins: 0, draws: 0, losses: 0, tier: 'B' as const
  }));
  return [...leagueA, ...leagueB];
};

export const generateOpponent = (strength: number = 60): FootballPlayer[] => {
  return [
    generatePlayer(strength, 'GK'),
    generatePlayer(strength, 'DEF'),
    generatePlayer(strength, 'DEF'),
    generatePlayer(strength, 'MID'),
    generatePlayer(strength, 'MID'),
    generatePlayer(strength, 'ATK'),
  ];
};

export const generateMarket = (): FootballPlayer[] => {
  return Array.from({ length: 8 }).map(() => generatePlayer(Math.random() * 40 + 40));
};
