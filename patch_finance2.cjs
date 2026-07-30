const fs = require('fs');
let code = fs.readFileSync('src/components/FinanceView.tsx', 'utf8');

const functionStartRegex = /export const FinanceView = \(\{ gameState, setGameState, squadWage \}: FinanceViewProps\) => \{/;
const newFunctionStart = `export const FinanceView = ({ gameState, setGameState, squadWage }: FinanceViewProps) => {
  const [tempStadiumName, setTempStadiumName] = React.useState(gameState.stadiumName ?? 'Arena Principal');
  
  React.useEffect(() => {
    if (gameState.stadiumName !== undefined) {
      setTempStadiumName(gameState.stadiumName);
    }
  }, [gameState.stadiumName]);
`;

if (code.match(functionStartRegex)) {
   code = code.replace(functionStartRegex, newFunctionStart);
   fs.writeFileSync('src/components/FinanceView.tsx', code);
   console.log("Patched!");
} else {
   console.log("Not found.");
}
