const fs = require('fs');
let code = fs.readFileSync('src/audio.ts', 'utf8');

const regexPlayNote = /function playNote\(freq: number, time: number\) \{[\s\S]*?osc\.stop\(time \+ 0\.15\);\s*\}/;

const newPlayNote = `function playNote(freq: number, time: number) {
  // Retro square wave (baseline)
  const osc1 = audioCtx.createOscillator();
  const gain1 = audioCtx.createGain();
  osc1.type = 'square';
  osc1.frequency.value = freq;
  osc1.connect(gain1);
  gain1.connect(masterGain);
  gain1.gain.setValueAtTime(0.02, time);
  gain1.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
  osc1.start(time);
  osc1.stop(time + 0.15);

  // Piano-like overlay (triangle + sine)
  const oscPiano = audioCtx.createOscillator();
  const gainPiano = audioCtx.createGain();
  oscPiano.type = 'triangle';
  oscPiano.frequency.value = freq;
  oscPiano.connect(gainPiano);
  gainPiano.connect(masterGain);
  
  // Piano ADSR envelope
  gainPiano.gain.setValueAtTime(0, time);
  gainPiano.gain.linearRampToValueAtTime(0.08, time + 0.02); // Fast attack
  gainPiano.gain.exponentialRampToValueAtTime(0.01, time + 0.3); // Decay
  
  oscPiano.start(time);
  oscPiano.stop(time + 0.3);
}`;

code = code.replace(regexPlayNote, newPlayNote);
fs.writeFileSync('src/audio.ts', code);
