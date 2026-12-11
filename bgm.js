(() => {
  const toggle = document.getElementById('bgmToggle');
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  let volume=.6,paused=false,preferred=true,onSettings=()=>{},effectsEnabled=true;
  window.GameAudio={configure(settings,change){volume=settings.volume;preferred=settings.music;effectsEnabled=settings.effects!==false;const b=document.getElementById('sfxToggle');b.textContent=effectsEnabled?'拾取音效：开':'拾取音效：关';b.setAttribute('aria-pressed',String(effectsEnabled));onSettings=change;},setVolume(v){volume=Math.max(0,Math.min(1,v));if(output)output.gain.value=paused||!enabled?0:volume;},setPaused(v){paused=v;if(output)output.gain.value=paused||!enabled?0:volume;if(effects)effects.gain.value=paused||!effectsEnabled?0:.22;if(context)nextBeat=context.currentTime+.03;},pickup(count=1){pickup(count);}};
  if (!AudioContext) {
    window.GameAudio={configure(){},setVolume(){},setPaused(){},pickup(){}};
    toggle.disabled = true;document.getElementById('sfxToggle').disabled=true;
    return;
  }

  const melody = [69, 72, 76, 74, 72, 69, 67, null,
    65, 69, 72, 76, 74, 72, 69, null];
  const bass = [45, 43, 41, 40];
  const beat = 0.48;
  let context;
  let output;
  let effects;
  let timer;
  let step = 0;
  let nextBeat;
  let enabled = false;
  let request = 0;

  function ensureContext(){
    if(!context){context=new AudioContext();output=context.createGain();output.gain.value=0;output.connect(context.destination);effects=context.createGain();effects.gain.value=paused||!effectsEnabled?0:.22;effects.connect(context.destination);}
  }
  function unlock(){try{ensureContext();context.resume().catch(()=>{});}catch{}}
  function pickup(count){
    if(!context||context.state!=='running'||paused||!effectsEnabled)return;
    // Bell-like rising dyad with a very short attack and a soft glassy tail.
    for(let i=0;i<Math.min(8,count);i++)for(const [frequency,delay,level] of [[1046.5,0,.3],[1568,.075,.2],[2093,.02,.07]]){
      const t=context.currentTime+.01+i*.08+delay,osc=context.createOscillator(),envelope=context.createGain();osc.type='sine';osc.frequency.value=frequency;
      envelope.gain.setValueAtTime(0,t);envelope.gain.linearRampToValueAtTime(level,t+.008);envelope.gain.exponentialRampToValueAtTime(.0001,t+.4);
      osc.connect(envelope).connect(effects);osc.start(t);osc.stop(t+.42);
    }
  }
  function playNote(note, time, length, volume) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12);
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(volume, time + 0.04);
    envelope.gain.exponentialRampToValueAtTime(0.001, time + length);
    oscillator.connect(envelope).connect(output);
    oscillator.start(time);
    oscillator.stop(time + length);
  }

  function schedule() {
    if(paused)return;
    nextBeat = Math.max(nextBeat, context.currentTime);
    while (nextBeat < context.currentTime + 0.2) {
      const note = melody[step % melody.length];
      if (note !== null) playNote(note, nextBeat, 0.72, 0.07);
      if (step % 4 === 0) playNote(bass[(step / 4) % bass.length], nextBeat, 1.6, 0.045);
      nextBeat += beat;
      step++;
    }
  }

  function stop() {
    request++;
    enabled = false;
    clearInterval(timer);
    if (output) output.gain.value = 0;
    toggle.setAttribute('aria-pressed', 'false');
    toggle.textContent = '开启背景音乐';
  }

  async function start() {
    if (enabled) return;
    enabled = true;
    const currentRequest = ++request;
    try {
      ensureContext();
      await context.resume();
      if (request !== currentRequest) return;
      output.gain.value = paused?0:volume;
      nextBeat = context.currentTime + 0.03;
      schedule();
      timer = setInterval(schedule, 80);
      toggle.setAttribute('aria-pressed', 'true');
      toggle.textContent = '关闭背景音乐';
    } catch {
      if (request === currentRequest) stop();
    }
  }

  for (const id of ['startBtn', 'keyboardBtn','tutorialCamera','tutorialKeyboard','welcomeTutorial']) {
    document.getElementById(id).addEventListener('click', ()=>{unlock();if(preferred)start();});
  }
  for(const id of ['switchKeyboard','retryCamera'])document.getElementById(id).addEventListener('click',unlock);
  document.getElementById('sfxToggle').addEventListener('click',()=>{unlock();effectsEnabled=!effectsEnabled;if(effects)effects.gain.value=paused||!effectsEnabled?0:.22;const b=document.getElementById('sfxToggle');b.textContent=effectsEnabled?'拾取音效：开':'拾取音效：关';b.setAttribute('aria-pressed',String(effectsEnabled));onSettings({effects:effectsEnabled});});
  toggle.addEventListener('click', () => {preferred=!enabled;onSettings({music:preferred});if(enabled)stop();else start();});
  window.addEventListener('pagehide', stop);
})();
