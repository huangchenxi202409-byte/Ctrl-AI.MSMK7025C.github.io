import { mountArt } from './art.js';
import { advance, config, difficulty, newRound, position, squeeze, titleFor } from './rules.js';

const el = id => document.getElementById(id);
const play = el('play');
const result = el('result');
const art = el('art');
const scene = mountArt(art);
scene.reset();
const button = el('squeeze');
const soundButton = el('sound');
const bestKey = 'sushiro-wasabi-best';
const soundKey = 'sushiro-wasabi-sound';
const store = {
 read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
 },
 write(key, value) {
  try { localStorage.setItem(key, String(value)); } catch { /* Play remains available. */ }
 }
};

let round = newRound();
let best = Math.max(0, Number(store.read(bestKey)) || 0);
let sound = store.read(soundKey) === 'true';
let audio;
let playing = false;
let frame = null;
let lastTime = 0;
let feedbackTimer;

function paintStats() {
 el('score').textContent = round.score;
 el('best').textContent = best;
 el('level').textContent = 'Lv.' + round.level;
 el('combo').hidden = round.combo < 2;
 el('combo').textContent = 'Combo ×' + round.combo;
 el('hearts').setAttribute('aria-label', '剩餘 ' + round.lives + ' 條生命');
 el('hearts').innerHTML = Array.from({length:config.lives}, (_, index) =>
  `<span aria-hidden="true" class="${index < round.lives ? 'full-heart' : 'lost-heart'}">♥</span>`
 ).join('');
 const width = difficulty(round.level).width;
 el('zone').style.width = width * 100 + '%';
 el('zone').style.left = (round.center - width / 2) * 100 + '%';
}

function paintPointer() {
 el('pointer').style.left = position(round) * 100 + '%';
}

function resetFeedback() {
 clearTimeout(feedbackTimer);
 art.dataset.state = 'idle';
 el('feedback').textContent = '';
 scene.settle();
}

function step(now) {
 frame = null;
 if (!playing || document.hidden) return;
 advance(round, now - lastTime);
 lastTime = now;
 paintPointer();
 frame = requestAnimationFrame(step);
}

function resume() {
 if (!playing || document.hidden || frame !== null) return;
 lastTime = performance.now();
 frame = requestAnimationFrame(step);
}

function pause() {
 if (frame !== null) cancelAnimationFrame(frame);
 frame = null;
}

function start() {
 pause();
 round = newRound();
 playing = true;
 play.hidden = false;
 result.hidden = true;
 button.textContent = '擠芥末！';
 scene.reset();
 resetFeedback();
 paintStats();
 paintPointer();
 resume();
}

function updateSoundButton() {
 soundButton.setAttribute('aria-pressed', String(sound));
 soundButton.setAttribute('aria-label', sound ? '關閉音效' : '開啟音效');
 soundButton.textContent = sound ? '音效開' : '音效關';
}

function unlockAudio() {
 const Audio = window.AudioContext || window.webkitAudioContext;
 if (!sound || !Audio) return;
 try {
  audio ||= new Audio();
  if (audio.state === 'suspended') audio.resume().catch(() => {});
 } catch { /* Audio is optional. */ }
}

function playTone(hit) {
 if (!sound || audio?.state !== 'running') return;
 const tone = audio.createOscillator();
 const gain = audio.createGain();
 const now = audio.currentTime;
 tone.type = hit ? 'sine' : 'triangle';
 tone.frequency.setValueAtTime(hit ? 540 : 240, now);
 tone.frequency.exponentialRampToValueAtTime(hit ? 780 : 140, now + .13);
 gain.gain.setValueAtTime(.085, now);
 gain.gain.exponentialRampToValueAtTime(.001, now + .17);
 tone.connect(gain).connect(audio.destination);
 tone.start(now);
 tone.stop(now + .18);
}

function finish() {
 playing = false;
 pause();
 clearTimeout(feedbackTimer);
 play.hidden = true;
 result.hidden = false;
 el('rank').textContent = titleFor(round.score);
 el('final-score').textContent = round.score;
 el('final-best').textContent = best;
 el('rank').focus();
}

function showFeedback(hit) {
 const state = hit ? 'hit' : 'miss';
 clearTimeout(feedbackTimer);
 art.dataset.state = 'idle';
 // Restart the visual reaction even on consecutive hits or misses.
 void art.offsetWidth;
 art.dataset.state = state;
 scene.react(hit);
 el('feedback').innerHTML = hit ? '剛剛好！ <strong>+10</strong>' : '擠多了！';
 feedbackTimer = setTimeout(resetFeedback, config.feedbackDuration);
}

button.addEventListener('click', () => {
 if (document.hidden) return;
 unlockAudio();
 if (!playing) {
  start();
  return;
 }
 // Judge the pointer position currently displayed on the screen.
 const hit = squeeze(round, performance.now());
 if (hit === null) return;
 if (round.score > best) {
  best = round.score;
  store.write(bestKey, best);
 }
 paintStats();
 playTone(hit);
 try { navigator.vibrate?.(hit ? 18 : 35); } catch { /* Unsupported device. */ }
 if (round.lives) showFeedback(hit);
 else finish();
});
el('retry').addEventListener('click', () => {
 unlockAudio();
 start();
 button.focus();
});
soundButton.addEventListener('click', () => {
 sound = !sound;
 store.write(soundKey, sound);
 updateSoundButton();
 unlockAudio();
});
document.addEventListener('visibilitychange', () => {
 if (document.hidden) pause();
 else resume();
});
window.addEventListener('pagehide', pause);
window.addEventListener('pageshow', resume);
updateSoundButton();
paintStats();
paintPointer();
