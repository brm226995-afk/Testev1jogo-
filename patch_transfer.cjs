const fs = require('fs');
let code = fs.readFileSync('src/components/TransferView.tsx', 'utf8');

code = code.replace(
  /export const TransferView = \(\{ market, squad, balance, onBuy, onSell, gameState, setGameState, defaultTab = 'MARKET' \}: TransferViewProps\) => \{/,
  "export const TransferView = ({ market, squad, balance, onBuy, onSell, gameState, setGameState, setMarket, defaultTab = 'MARKET' }: TransferViewProps & { setMarket?: any }) => {"
);

code = code.replace(
  /onClick=\{\(\) => setGameState\(prev => \(\{ \.\.\.prev, market: generateMarket\(\) \}\)\)\}/,
  "onClick={() => setMarket ? setMarket(generateMarket()) : null}"
);

fs.writeFileSync('src/components/TransferView.tsx', code);
