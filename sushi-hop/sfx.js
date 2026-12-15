'use strict';

function createHopAudio(control) {
  let muted=false, playing=false, context, output;
  try { muted=localStorage.getItem('sushi-hop-muted')==='1'; } catch {}

  function pluck(note,at,length,volume,wave='sine',endNote=note) {
    const oscillator=context.createOscillator(), envelope=context.createGain();
    const frequency=midi=>440*2**((midi-69)/12);
    oscillator.type=wave;
    oscillator.frequency.setValueAtTime(frequency(note),at);
    oscillator.frequency.exponentialRampToValueAtTime(frequency(endNote),at+length);
    envelope.gain.setValueAtTime(.0001,at);
    envelope.gain.exponentialRampToValueAtTime(volume,at+.014);
    envelope.gain.exponentialRampToValueAtTime(.0001,at+length);
    oscillator.connect(envelope).connect(output);
    oscillator.start(at);oscillator.stop(at+length+.02);
  }

  function sync() {
    control.textContent=muted?'音效：关':'音效：开';
    control.setAttribute('aria-pressed',String(!muted));
    if(muted||!playing||document.hidden){
      if(context?.state==='running')void context.suspend().catch(()=>{});
      return;
    }
    try {
      if(!context){
        context=new (window.AudioContext||window.webkitAudioContext)();
        output=context.createGain();output.gain.value=.36;output.connect(context.destination);
      }
      void context.resume().catch(()=>{});
    } catch {}
  }

  control.addEventListener('click',()=>{
    muted=!muted;
    try {localStorage.setItem('sushi-hop-muted',muted?'1':'0');}catch{}
    sync();
  });
  document.addEventListener('visibilitychange',sync);
  sync();

  return {
    start(){playing=true;sync();},
    stop(){playing=false;sync();},
    cue(kind){
      if(!playing||muted||document.hidden||context?.state!=='running')return;
      const at=context.currentTime+.01;
      if(kind==='charge')pluck(55,at,.36,.1,'sine',65);
      if(kind==='land'||kind==='perfect'){
        pluck(kind==='perfect'?84:79,at,.16,.13,'triangle');
        if(kind==='perfect')pluck(88,at+.075,.19,.085);
      }
    }
  };
}
