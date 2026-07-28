const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

if (!code.includes('MessageSquare')) {
  code = code.replace(
    "import { Trophy, Users,",
    "import { MessageSquare, Briefcase, Trophy, Users,"
  );
  fs.writeFileSync('src/App.tsx', code);
}
