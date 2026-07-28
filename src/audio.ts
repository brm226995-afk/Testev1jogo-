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
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc.type = 'square';
  osc.frequency.value = freq;
  
  osc.connect(gain);
  gain.connect(masterGain);
  
  gain.gain.setValueAtTime(0.05, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
  
  osc.start(time);
  osc.stop(time + 0.15);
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
