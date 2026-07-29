const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
const masterGain = audioCtx.createGain();
masterGain.connect(audioCtx.destination);
masterGain.gain.value = 0.5;

let isPlaying = false;
let currentNote = 0;
// simple energetic retro progression
const notes = [
  261.63, 261.63, 392.00, 392.00, 349.23, 349.23, 261.63, 261.63,
  329.63, 329.63, 293.66, 293.66, 261.63, 261.63, 196.00, 196.00
];

let nextNoteTime = 0;
let timerID: number;

function scheduleNote() {
  while (nextNoteTime < audioCtx.currentTime + 0.1) {
    playNote(notes[currentNote], nextNoteTime);
    nextNoteTime += 0.2; // 150 BPM approx
    currentNote = (currentNote + 1) % notes.length;
  }
  timerID = requestAnimationFrame(scheduleNote);
}

function playNote(freq: number, time: number) {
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
}

export const musicController = {
  play: () => {
    if (isPlaying) return;
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    isPlaying = true;
    nextNoteTime = audioCtx.currentTime + 0.1;
    scheduleNote();
  },
  stop: () => {
    isPlaying = false;
    cancelAnimationFrame(timerID);
  },
  setVolume: (vol: number) => {
    masterGain.gain.value = vol;
  },
  getVolume: () => masterGain.gain.value
};
