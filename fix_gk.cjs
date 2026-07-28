const fs = require('fs');
let code = fs.readFileSync('src/components/MatchEngine.tsx', 'utf8');

code = code.replace(
  "ball.x = p.x; ball.y = p.y;\n              ball.vx = p.isHome ? 15 : -15;",
  "ball.x = p.x + (p.isHome ? 30 : -30);\n              ball.vx = p.isHome ? 15 : -15;"
);

fs.writeFileSync('src/components/MatchEngine.tsx', code);
