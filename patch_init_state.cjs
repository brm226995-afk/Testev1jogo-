const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  "sponsorProgress: 0",
  "sponsorProgress: 0,\n      kitSupplier: '',\n      shirtPrice: 80,\n      fanMembershipPrice: 30,\n      fanMembershipCount: 0,\n      fanMembershipPerks: false"
);
fs.writeFileSync('src/App.tsx', code);
