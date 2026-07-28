const fs = require('fs');
let code = fs.readFileSync('src/components/SocialView.tsx', 'utf8');

code = code.replace(
  "alert(\\`Reação da postagem: \\${reaction}\\`);",
  "alert(`Reação da postagem: ${reaction}`);"
);

fs.writeFileSync('src/components/SocialView.tsx', code);
