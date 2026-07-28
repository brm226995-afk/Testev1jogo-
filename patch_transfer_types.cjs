const fs = require('fs');
let code = fs.readFileSync('src/components/TransferView.tsx', 'utf8');

code = code.replace(
  "useState<'idle' | 'rejected' | 'success'>('idle')",
  "useState<'idle' | 'rejected' | 'success' | 'rival'>('idle')"
);

fs.writeFileSync('src/components/TransferView.tsx', code);
