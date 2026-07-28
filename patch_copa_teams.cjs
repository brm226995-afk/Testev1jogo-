const fs = require('fs');
let code = fs.readFileSync('src/data.ts', 'utf8');

const copaTeams = `
export const fictionalCopaTeams = [
  "XV de Jau", "Ferroviária Locomotiva", "Tuna Luso Águia", "Moto Club Papão",
  "Nacional Borba Gato", "Rio Branco Capa-Preta", "Caxias Grená", "Brasil de Pelotas",
  "Ypiranga Canarinho", "Volta Redonda Voltaço", "Bangu Castor", "Treze Galo",
  "Botafogo Pantera", "Gama Periquito", "Brasiliense Jacaré", "Sergipe Gipão",
  "Confiança Dragão", "Sampaio Corrêa Tubarão", "Manaus Gavião", "São Raimundo Tufão",
  "Paysandu Lobo", "Remo Leão", "Vitória das Tabocas", "Santa Cruz Cobra Coral"
];
`;

if (!code.includes('fictionalCopaTeams')) {
  code = code.replace('export const fictionalBrazilianTeams', copaTeams + '\nexport const fictionalBrazilianTeams');
  fs.writeFileSync('src/data.ts', code);
}
