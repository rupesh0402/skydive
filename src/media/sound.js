let audio = null;
function unlockAudio() {
  // Sound effects are optional; Safari/unsupported audio must not block play.
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!audio && Audio) audio = new Audio();
    if (audio?.state === "suspended") audio.resume().catch(() => {});
  } catch {}
}
function tone(frequency) {
  if (station.muted || !audio || audio.state !== "running") return;
  try {
    const o = audio.createOscillator(),
      g = audio.createGain();
    o.frequency.value = frequency;
    o.type = "triangle";
    g.gain.setValueAtTime(0.028, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.11);
    o.connect(g);
    g.connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + 0.11);
  } catch {}
}

// Local recordings load on demand. Never block gameplay on decoding or autoplay.
const soundFiles = {
  laser: "assets/audio/laser.wav",
  salvo: "assets/audio/salvo.wav",
  cannon: "assets/audio/cannon.wav",
  bomb: "assets/audio/bomb.wav",
  boss: "assets/audio/boss.wav",
  construction: "assets/audio/construct.wav",
};
const clips = new Map();
function playEffect(key) {
  if (station.muted || !soundFiles[key] || !window.Audio) return;
  try {
    if (!clips.has(key)) clips.set(key, new window.Audio(soundFiles[key]));
    const clip = clips.get(key);
    const spacing = { cannon: 0.24, laser: 0.14, salvo: 0.55 };
    if (!clip.paused && clip.currentTime < (spacing[key] || 0)) return;
    if (key === "salvo" || key === "cannon") clip.playbackRate = 0.94 + Math.random() * 0.12;
    clip.volume = { cannon: 0.24, laser: 0.23, salvo: 0.25, boss: 0.55 }[key] ?? 0.48;
    clip.currentTime = 0;
    clip.play()?.catch(() => {});
  } catch {
    /* Optional sound may be unavailable in embedded browsers. */
  }
}
function toggleSound() {
  station.muted = !station.muted;
  if (station.muted) for (const clip of clips.values()) clip.pause();
  saveCareer();
}
