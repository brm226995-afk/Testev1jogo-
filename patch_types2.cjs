const fs = require('fs');
let code = fs.readFileSync('src/types.ts', 'utf8');

if (!code.includes('kitSupplier')) {
  code = code.replace(
    "nationalPlayerId?: string;",
    "nationalPlayerId?: string;\n  kitSupplier?: string;\n  shirtPrice?: number;\n  fanMembershipPrice?: number;\n  fanMembershipCount?: number;\n  fanMembershipPerks?: boolean;"
  );
  fs.writeFileSync('src/types.ts', code);
}
