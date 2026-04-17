/**
 * ══════════════════════════════════════════════
 *  VoiceForge — Azure AI Speech Studio
 *  script.js  |  Full STT + TTS implementation
 *  Uses: Microsoft Azure Cognitive Services SDK
 * ══════════════════════════════════════════════
 */

/* ──────────────────────────────
   A. DOM REFERENCES
   ────────────────────────────── */
const apiKeyInput    = document.getElementById('apiKey');
const apiRegionInput = document.getElementById('apiRegion');
const eyeBtn         = document.getElementById('eyeBtn');
const credStatus     = document.getElementById('credStatus');
const credDot        = credStatus.querySelector('.status-dot');
const credStatusText = document.getElementById('credStatusText');
const collapseBtn    = document.getElementById('collapseCredBtn');
const credBody       = document.getElementById('credentialsBody');

const sttModeBtn     = document.getElementById('sttModeBtn');
const ttsModeBtn     = document.getElementById('ttsModeBtn');
const sttPanel       = document.getElementById('sttPanel');
const ttsPanel       = document.getElementById('ttsPanel');

const langSelect     = document.getElementById('languageSelect');
const voiceSelect    = document.getElementById('voiceSelect');
const speedRange     = document.getElementById('speedRange');
const pitchRange     = document.getElementById('pitchRange');
const speedVal       = document.getElementById('speedVal');
const pitchVal       = document.getElementById('pitchVal');
const voiceGroup     = document.getElementById('voiceGroup');
const speedGroup     = document.getElementById('speedGroup');
const pitchGroup     = document.getElementById('pitchGroup');

const micBtn         = document.getElementById('micBtn');
const micIcon        = document.getElementById('micIcon');
const micLabel       = document.getElementById('micLabel');
const waveRing       = document.getElementById('waveRing');
const waveformBars   = document.getElementById('waveformBars');

const sttOutput      = document.getElementById('sttOutput');
const interimText    = document.getElementById('interimText');
const sttCharCount   = document.getElementById('sttCharCount');
const copySTTBtn     = document.getElementById('copySTTBtn');
const clearSTTBtn    = document.getElementById('clearSTTBtn');
const sttDot         = document.getElementById('sttDot');
const sttStatusText  = document.getElementById('sttStatusText');
const sttTimer       = document.getElementById('sttTimer');

const ttsInput       = document.getElementById('ttsInput');
const ttsCharCount   = document.getElementById('ttsCharCount');
const clearTTSBtn    = document.getElementById('clearTTSBtn');
const speakBtn       = document.getElementById('speakBtn');
const pauseBtn       = document.getElementById('pauseBtn');
const stopTTSBtn     = document.getElementById('stopTTSBtn');
const downloadBtn    = document.getElementById('downloadBtn');
const speakerViz     = document.getElementById('speakerViz');
const ttsDot         = document.getElementById('ttsDot');
const ttsStatusText  = document.getElementById('ttsStatusText');

const loadingOverlay = document.getElementById('loadingOverlay');
const loadingLabel   = document.getElementById('loadingLabel');
const toastContainer = document.getElementById('toastContainer');
const themeToggle    = document.getElementById('themeToggle');
const themeIcon      = document.getElementById('themeIcon');
const bgCanvas       = document.getElementById('bgCanvas');

/* ──────────────────────────────
   B. APP STATE
   ────────────────────────────── */
let currentMode       = 'stt';   // 'stt' | 'tts'
let recognizer        = null;    // Azure STT recognizer instance
let synthesizer       = null;    // Azure TTS synthesizer instance
let isRecording       = false;
let isSpeaking        = false;
let isPaused          = false;
let recordingTimerID  = null;
let recordingSeconds  = 0;
let lastAudioData     = null;    // For download feature
let animFrameID       = null;

/* Voice lists per language (neural voices) */
const VOICE_MAP = {
  'en-US': [
    { value: 'en-US-JennyNeural',   label: 'Jenny (Female · Neural)' },
    { value: 'en-US-GuyNeural',     label: 'Guy (Male · Neural)' },
    { value: 'en-US-AriaNeural',    label: 'Aria (Female · Neural)' },
    { value: 'en-US-DavisNeural',   label: 'Davis (Male · Neural)' },
    { value: 'en-US-AmberNeural',   label: 'Amber (Female · Neural)' },
    { value: 'en-US-BrandonNeural', label: 'Brandon (Male · Neural)' },
  ],
  'en-GB': [
    { value: 'en-GB-SoniaNeural',   label: 'Sonia (Female · Neural)' },
    { value: 'en-GB-RyanNeural',    label: 'Ryan (Male · Neural)' },
    { value: 'en-GB-LibbyNeural',   label: 'Libby (Female · Neural)' },
  ],
  'hi-IN': [
    { value: 'hi-IN-SwaraNeural',   label: 'Swara (Female · Neural)' },
    { value: 'hi-IN-MadhurNeural',  label: 'Madhur (Male · Neural)' },
  ],
  'es-ES': [
    { value: 'es-ES-ElviraNeural',  label: 'Elvira (Female · Neural)' },
    { value: 'es-ES-AlvaroNeural',  label: 'Alvaro (Male · Neural)' },
  ],
  'fr-FR': [
    { value: 'fr-FR-DeniseNeural',  label: 'Denise (Female · Neural)' },
    { value: 'fr-FR-HenriNeural',   label: 'Henri (Male · Neural)' },
  ],
  'de-DE': [
    { value: 'de-DE-KatjaNeural',   label: 'Katja (Female · Neural)' },
    { value: 'de-DE-ConradNeural',  label: 'Conrad (Male · Neural)' },
  ],
  'ja-JP': [
    { value: 'ja-JP-NanamiNeural',  label: 'Nanami (Female · Neural)' },
    { value: 'ja-JP-KeitaNeural',   label: 'Keita (Male · Neural)' },
  ],
  'zh-CN': [
    { value: 'zh-CN-XiaoxiaoNeural',label: 'Xiaoxiao (Female · Neural)' },
    { value: 'zh-CN-YunxiNeural',   label: 'Yunxi (Male · Neural)' },
  ],
  'ar-SA': [
    { value: 'ar-SA-ZariyahNeural', label: 'Zariyah (Female · Neural)' },
    { value: 'ar-SA-HamedNeural',   label: 'Hamed (Male · Neural)' },
  ],
  'pt-BR': [
    { value: 'pt-BR-FranciscaNeural',label: 'Francisca (Female · Neural)' },
    { value: 'pt-BR-AntonioNeural',  label: 'Antonio (Male · Neural)' },
  ],
  'ko-KR': [
    { value: 'ko-KR-SunHiNeural',   label: 'SunHi (Female · Neural)' },
    { value: 'ko-KR-InJoonNeural',  label: 'InJoon (Male · Neural)' },
  ],
  'it-IT': [
    { value: 'it-IT-ElsaNeural',    label: 'Elsa (Female · Neural)' },
    { value: 'it-IT-DiegoNeural',   label: 'Diego (Male · Neural)' },
  ],
  'ru-RU': [
    { value: 'ru-RU-SvetlanaNeural',label: 'Svetlana (Female · Neural)' },
    { value: 'ru-RU-DmitryNeural',  label: 'Dmitry (Male · Neural)' },
  ],
};

/* ──────────────────────────────
   C. BACKGROUND CANVAS (nebula)
   ────────────────────────────── */
(function initCanvas() {
  const ctx = bgCanvas.getContext('2d');
  let W, H;
  const particles = [];

  function resize() {
    W = bgCanvas.width  = window.innerWidth;
    H = bgCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  // Create soft glowing orbs
  for (let i = 0; i < 5; i++) {
    particles.push({
      x: Math.random() * 1,
      y: Math.random() * 1,
      r: 200 + Math.random() * 300,
      dx: (Math.random() - 0.5) * 0.0002,
      dy: (Math.random() - 0.5) * 0.0002,
      hue: [190, 260, 290, 200, 310][i],
    });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.x = Math.max(0.1, Math.min(0.9, p.x + p.dx));
      p.y = Math.max(0.1, Math.min(0.9, p.y + p.dy));
      const grd = ctx.createRadialGradient(p.x*W, p.y*H, 0, p.x*W, p.y*H, p.r);
      grd.addColorStop(0, `hsla(${p.hue},100%,60%,0.07)`);
      grd.addColorStop(1, `hsla(${p.hue},100%,60%,0)`);
      ctx.beginPath();
      ctx.arc(p.x*W, p.y*H, p.r, 0, Math.PI*2);
      ctx.fillStyle = grd;
      ctx.fill();
    });
    animFrameID = requestAnimationFrame(draw);
  }
  draw();
})();

/* ──────────────────────────────
   D. CREDENTIALS — show/hide
   ────────────────────────────── */
eyeBtn.addEventListener('click', () => {
  apiKeyInput.type = apiKeyInput.type === 'password' ? 'text' : 'password';
  eyeBtn.textContent = apiKeyInput.type === 'password' ? '👁' : '🙈';
});

collapseBtn.addEventListener('click', () => {
  const collapsed = credBody.classList.toggle('collapsed');
  collapseBtn.classList.toggle('collapsed', collapsed);
  collapseBtn.textContent = collapsed ? '▶' : '▼';
});

// Watch for credential changes
[apiKeyInput, apiRegionInput].forEach(el =>
  el.addEventListener('input', updateCredStatus)
);

/** Update the credential status indicator */
function updateCredStatus() {
  const key    = apiKeyInput.value.trim();
  const region = apiRegionInput.value.trim();
  if (key && region) {
    credDot.className   = 'status-dot active';
    credStatusText.textContent = `Configured — Region: ${region}`;
  } else {
    credDot.className   = 'status-dot inactive';
    credStatusText.textContent = 'Not configured — enter credentials above';
  }
}

/** Returns {key, region} or null if not configured */
function getCredentials() {
  const key    = apiKeyInput.value.trim();
  const region = apiRegionInput.value.trim();
  if (!key || !region) {
    toast('⚠️ Please enter your Azure API Key and Region first.', 'error');
    return null;
  }
  return { key, region };
}

/* ──────────────────────────────
   E. MODE TOGGLE
   ────────────────────────────── */
sttModeBtn.addEventListener('click', () => switchMode('stt'));
ttsModeBtn.addEventListener('click', () => switchMode('tts'));

function switchMode(mode) {
  if (mode === currentMode) return;

  // Stop any active sessions
  if (isRecording) stopRecording();
  if (isSpeaking) stopSpeaking();

  currentMode = mode;
  sttModeBtn.classList.toggle('active', mode === 'stt');
  ttsModeBtn.classList.toggle('active', mode === 'tts');
  sttPanel.classList.toggle('hidden', mode !== 'stt');
  ttsPanel.classList.toggle('hidden', mode !== 'tts');

  // Show/hide relevant settings
  voiceGroup.style.display = mode === 'tts' ? '' : 'none';
  speedGroup.style.display = mode === 'tts' ? '' : 'none';
  pitchGroup.style.display = mode === 'tts' ? '' : 'none';
}

// Init: hide TTS-only settings on load
voiceGroup.style.display = 'none';
speedGroup.style.display = 'none';
pitchGroup.style.display = 'none';

/* ──────────────────────────────
   F. LANGUAGE / VOICE DROPDOWNS
   ────────────────────────────── */
langSelect.addEventListener('change', () => {
  const lang = langSelect.value;
  const voices = VOICE_MAP[lang] || VOICE_MAP['en-US'];
  voiceSelect.innerHTML = voices
    .map(v => `<option value="${v.value}">${v.label}</option>`)
    .join('');
});

/* ──────────────────────────────
   G. RANGE SLIDERS — live labels
   ────────────────────────────── */
speedRange.addEventListener('input', () => {
  speedVal.textContent = parseFloat(speedRange.value).toFixed(1) + '×';
  updateRangeTrack(speedRange);
});
pitchRange.addEventListener('input', () => {
  const v = parseInt(pitchRange.value);
  pitchVal.textContent = (v >= 0 ? '+' : '') + v + ' Hz';
  updateRangeTrack(pitchRange);
});

/** Paint the filled portion of a range track */
function updateRangeTrack(el) {
  const min = parseFloat(el.min);
  const max = parseFloat(el.max);
  const val = parseFloat(el.value);
  const pct = ((val - min) / (max - min)) * 100;
  el.style.setProperty('--pct', pct + '%');
}
updateRangeTrack(speedRange);
updateRangeTrack(pitchRange);

/* ──────────────────────────────
   H. SPEECH-TO-TEXT (STT)
   ────────────────────────────── */

/** Start / stop recording toggle */
micBtn.addEventListener('click', () => {
  if (!isRecording) startRecording();
  else stopRecording();
});

async function startRecording() {
  const creds = getCredentials();
  if (!creds) return;

  // Check mic permission
  try {
    await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (err) {
    toast('🎤 Microphone access denied. Please allow mic permission.', 'error');
    return;
  }

  // Build Azure Speech config
  let speechConfig;
  try {
    speechConfig = SpeechSDK.SpeechConfig.fromSubscription(creds.key, creds.region);
    speechConfig.speechRecognitionLanguage = langSelect.value;
  } catch (err) {
    toast('❌ Invalid Azure credentials. Please check your API Key and Region.', 'error');
    credDot.className = 'status-dot error';
    return;
  }

  const audioConfig = SpeechSDK.AudioConfig.fromDefaultMicrophoneInput();
  recognizer = new SpeechSDK.SpeechRecognizer(speechConfig, audioConfig);

  /* Interim (partial) results */
  recognizer.recognizing = (s, e) => {
    interimText.textContent = '…' + e.result.text;
  };

  /* Final recognized chunk */
  recognizer.recognized = (s, e) => {
    interimText.textContent = '';
    if (e.result.reason === SpeechSDK.ResultReason.RecognizedSpeech && e.result.text) {
      const existing = sttOutput.value;
      sttOutput.value = existing ? existing + ' ' + e.result.text : e.result.text;
      updateSTTCount();
    }
  };

  /* Session stopped */
  recognizer.sessionStopped = () => {
    stopRecording();
    toast('✅ Recording session ended.', 'success');
  };

  /* Error */
  recognizer.canceled = (s, e) => {
    if (e.reason === SpeechSDK.CancellationReason.Error) {
      toast(`❌ Azure STT Error: ${e.errorDetails}`, 'error');
      credDot.className = 'status-dot error';
    }
    stopRecording();
  };

  // Start continuous recognition
  recognizer.startContinuousRecognitionAsync(
    () => {
      isRecording = true;
      setMicActive(true);
      startTimer();
      toast('🎙 Listening… speak now!', 'info');
    },
    err => {
      toast(`❌ Could not start recording: ${err}`, 'error');
    }
  );
}

function stopRecording() {
  if (!recognizer) { isRecording = false; setMicActive(false); stopTimer(); return; }
  recognizer.stopContinuousRecognitionAsync(
    () => {
      recognizer.close();
      recognizer = null;
      isRecording = false;
      setMicActive(false);
      stopTimer();
      interimText.textContent = '';
    },
    err => {
      console.error('Stop error:', err);
      recognizer = null;
      isRecording = false;
      setMicActive(false);
      stopTimer();
    }
  );
}

function setMicActive(active) {
  micBtn.classList.toggle('active', active);
  micIcon.textContent       = active ? '⏹' : '🎤';
  micLabel.textContent      = active ? 'Click to stop recording' : 'Click to start recording';
  waveRing.classList.toggle('recording', active);
  waveformBars.classList.toggle('active', active);
  sttDot.className          = active ? 'status-dot listening' : 'status-dot inactive';
  sttStatusText.textContent = active ? 'Listening…' : 'Ready';
}

/* Recording timer */
function startTimer() {
  recordingSeconds = 0;
  updateTimerDisplay();
  recordingTimerID = setInterval(() => {
    recordingSeconds++;
    updateTimerDisplay();
  }, 1000);
}
function stopTimer() {
  clearInterval(recordingTimerID);
  sttTimer.textContent = '00:00';
}
function updateTimerDisplay() {
  const m = String(Math.floor(recordingSeconds / 60)).padStart(2, '0');
  const s = String(recordingSeconds % 60).padStart(2, '0');
  sttTimer.textContent = `${m}:${s}`;
}

/* STT output controls */
copySTTBtn.addEventListener('click', () => {
  const text = sttOutput.value.trim();
  if (!text) { toast('📋 Nothing to copy yet.', 'info'); return; }
  copyToClipboard(text, 'Transcription copied!');
});

clearSTTBtn.addEventListener('click', () => {
  sttOutput.value = '';
  interimText.textContent = '';
  updateSTTCount();
  toast('🗑 Cleared.', 'info');
});

sttOutput.addEventListener('input', updateSTTCount);
function updateSTTCount() {
  sttCharCount.textContent = sttOutput.value.length + ' chars';
}

/* ──────────────────────────────
   I. TEXT-TO-SPEECH (TTS)
   ────────────────────────────── */

/* Character counter for TTS input */
ttsInput.addEventListener('input', () => {
  const len = ttsInput.value.length;
  ttsCharCount.textContent = `${len} / 5000`;
  if (len > 4500) ttsCharCount.style.color = 'var(--accent-pink)';
  else ttsCharCount.style.color = '';
});

clearTTSBtn.addEventListener('click', () => {
  ttsInput.value = '';
  ttsCharCount.textContent = '0 / 5000';
  ttsCharCount.style.color = '';
  toast('🗑 Cleared.', 'info');
});

speakBtn.addEventListener('click', startSpeaking);
pauseBtn.addEventListener('click', togglePause);
stopTTSBtn.addEventListener('click', stopSpeaking);

async function startSpeaking() {
  const creds = getCredentials();
  if (!creds) return;

  const text = ttsInput.value.trim();
  if (!text) { toast('⚠️ Please enter some text to speak.', 'error'); return; }

  showLoading('Synthesizing speech…');

  // Build Speech config
  let speechConfig;
  try {
    speechConfig = SpeechSDK.SpeechConfig.fromSubscription(creds.key, creds.region);
  } catch (err) {
    hideLoading();
    toast('❌ Invalid Azure credentials.', 'error');
    return;
  }

  speechConfig.speechSynthesisVoiceName = voiceSelect.value;

  // Rate (speed) and pitch via SSML
  const rate  = parseFloat(speedRange.value).toFixed(1);
  const pitch = parseInt(pitchRange.value);
  const pitchStr = pitch >= 0 ? `+${pitch}Hz` : `${pitch}Hz`;

  const ssml = `
    <speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis"
           xml:lang="${langSelect.value}">
      <voice name="${voiceSelect.value}">
        <prosody rate="${rate}" pitch="${pitchStr}">
          ${escapeXml(text)}
        </prosody>
      </voice>
    </speak>
  `.trim();

  // Use PullAudioOutputStream to capture audio for download
  const pullStream   = SpeechSDK.AudioOutputStream.createPullStream();
  const audioConfig  = SpeechSDK.AudioConfig.fromStreamOutput(pullStream);
  synthesizer        = new SpeechSDK.SpeechSynthesizer(speechConfig, audioConfig);

  synthesizer.speakSsmlAsync(
    ssml,
    result => {
      hideLoading();
      if (result.reason === SpeechSDK.ResultReason.SynthesizingAudioCompleted) {
        // Save audio data for download
        lastAudioData = result.audioData;
        // Play the audio
        playAudioBuffer(result.audioData);
        toast('🔊 Speaking!', 'success');
      } else if (result.reason === SpeechSDK.ResultReason.Canceled) {
        const detail = SpeechSDK.SpeechSynthesisCancellationDetails.fromResult(result);
        toast(`❌ TTS Error: ${detail.errorDetails}`, 'error');
        credDot.className = 'status-dot error';
      }
      synthesizer.close();
    },
    err => {
      hideLoading();
      toast(`❌ Synthesis failed: ${err}`, 'error');
      synthesizer.close();
    }
  );
}

/* Play ArrayBuffer via Web Audio API */
function playAudioBuffer(arrayBuffer) {
  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  audioCtx.decodeAudioData(arrayBuffer.slice(0), buffer => {
    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(audioCtx.destination);

    isSpeaking = true; isPaused = false;
    setSpeakerActive(true);
    setTTSBtns(true);

    source.start(0);
    source.onended = () => {
      isSpeaking = false; isPaused = false;
      setSpeakerActive(false);
      setTTSBtns(false);
    };

    // Store source for pause/stop
    window.__ttsSource   = source;
    window.__ttsAudioCtx = audioCtx;
  }, err => {
    toast(`❌ Audio decode error: ${err.message}`, 'error');
  });
}

function togglePause() {
  if (!window.__ttsAudioCtx) return;
  if (!isPaused) {
    window.__ttsAudioCtx.suspend();
    isPaused = true;
    pauseBtn.querySelector('span:last-child').textContent = 'Resume';
    ttsStatusText.textContent = 'Paused';
    ttsDot.className = 'status-dot inactive';
    toast('⏸ Paused', 'info');
  } else {
    window.__ttsAudioCtx.resume();
    isPaused = false;
    pauseBtn.querySelector('span:last-child').textContent = 'Pause';
    ttsStatusText.textContent = 'Speaking…';
    ttsDot.className = 'status-dot speaking';
    toast('▶ Resumed', 'info');
  }
}

function stopSpeaking() {
  if (window.__ttsSource) {
    try { window.__ttsSource.stop(); } catch(e) {}
    window.__ttsSource = null;
  }
  if (window.__ttsAudioCtx) {
    window.__ttsAudioCtx.close();
    window.__ttsAudioCtx = null;
  }
  isSpeaking = false; isPaused = false;
  setSpeakerActive(false);
  setTTSBtns(false);
  if (pauseBtn.querySelector('span:last-child'))
    pauseBtn.querySelector('span:last-child').textContent = 'Pause';
}

function setSpeakerActive(active) {
  speakerViz.classList.toggle('active', active);
  ttsDot.className          = active ? 'status-dot speaking' : 'status-dot inactive';
  ttsStatusText.textContent = active ? 'Speaking…' : 'Ready';
}

function setTTSBtns(active) {
  speakBtn.disabled   = active;
  pauseBtn.disabled   = !active;
  stopTTSBtn.disabled = !active;
  downloadBtn.disabled = !lastAudioData;
}

/* Download audio */
downloadBtn.addEventListener('click', () => {
  if (!lastAudioData) { toast('⚠️ No audio to download yet.', 'info'); return; }
  const blob = new Blob([lastAudioData], { type: 'audio/wav' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = 'voiceforge-speech.wav';
  a.click();
  URL.revokeObjectURL(url);
  toast('⬇ Downloading audio…', 'success');
});

/* ──────────────────────────────
   J. THEME TOGGLE
   ────────────────────────────── */
themeToggle.addEventListener('click', () => {
  const html  = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  html.setAttribute('data-theme', isDark ? 'light' : 'dark');
  themeIcon.textContent = isDark ? '🌙' : '☀️';
});

/* ──────────────────────────────
   K. UTILITIES
   ────────────────────────────── */

/** Show toast notification */
function toast(message, type = 'info') {
  const emojis = { success: '✅', error: '❌', info: 'ℹ️' };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span class="toast-emoji">${emojis[type]}</span><span>${message}</span>`;
  toastContainer.appendChild(el);
  setTimeout(() => el.remove(), 3700);
}

/** Copy text to clipboard */
async function copyToClipboard(text, successMsg = 'Copied!') {
  try {
    await navigator.clipboard.writeText(text);
    toast('📋 ' + successMsg, 'success');
  } catch {
    // Fallback
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity  = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    toast('📋 ' + successMsg, 'success');
  }
}

/** Show loading overlay */
function showLoading(label = 'Processing…') {
  loadingLabel.textContent = label;
  loadingOverlay.classList.remove('hidden');
}
/** Hide loading overlay */
function hideLoading() {
  loadingOverlay.classList.add('hidden');
}

/** Escape XML special chars for SSML */
function escapeXml(str) {
  return str
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&apos;');
}

/* ──────────────────────────────
   L. WAVEFORM — mic audio level
      via AnalyserNode
   ────────────────────────────── */
let analyser = null;
let micStream = null;
const bars = waveformBars.querySelectorAll('span');

/** Hook up AnalyserNode to microphone for live bar heights */
async function startAudioAnalyser() {
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const source   = audioCtx.createMediaStreamSource(micStream);
    analyser        = audioCtx.createAnalyser();
    analyser.fftSize = 64;
    source.connect(analyser);
    animateBars();
  } catch { /* microphone may not be available at this stage */ }
}

function animateBars() {
  if (!analyser) return;
  const data = new Uint8Array(analyser.frequencyBinCount);
  function frame() {
    if (!isRecording) { bars.forEach(b => b.style.height = '6px'); return; }
    analyser.getByteFrequencyData(data);
    bars.forEach((b, i) => {
      const idx = Math.floor(i * data.length / bars.length);
      const h = Math.max(6, (data[idx] / 255) * 38);
      b.style.height = h + 'px';
    });
    requestAnimationFrame(frame);
  }
  frame();
}

/* Override startRecording to also launch analyser */
const _origStart = startRecording;
// Patch: run analyser alongside
micBtn.addEventListener('click', async () => {
  // Audio analyser launched on first record click
  if (!analyser) await startAudioAnalyser();
}, { capture: true });

/* ──────────────────────────────
   M. INIT
   ────────────────────────────── */
(function init() {
  // Set initial range track fills
  updateRangeTrack(speedRange);
  updateRangeTrack(pitchRange);

  // Show welcome toast
  setTimeout(() => toast('👋 Welcome to VoiceForge! Enter your Azure credentials to begin.', 'info'), 800);
})();