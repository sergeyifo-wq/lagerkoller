let ctx:AudioContext|undefined
export function playCue(win:boolean,bonus=false){
 try{
  ctx??=new AudioContext()
  if(ctx.state==='suspended')void ctx.resume().catch(()=>{})
  const c=ctx
  const notes=win?bonus?[392,493.88,587,784]:[587,880]:[285,165]
  for(const [i,n] of notes.entries()){
   const osc=c.createOscillator(),gain=c.createGain(),t=c.currentTime+i*.088
   osc.type=win?'sine':'triangle'
   osc.frequency.setValueAtTime(n,t)
   osc.frequency.exponentialRampToValueAtTime(n*(win?1.04:.75),t+.16)
   gain.gain.setValueAtTime(.0001,t)
   gain.gain.exponentialRampToValueAtTime(.081,t+.015)
   gain.gain.exponentialRampToValueAtTime(.0001,t+.19)
   osc.connect(gain);gain.connect(c.destination)
   osc.start(t);osc.stop(t+.21)
  }
 }catch{/* Visual cues also work in silent browsers. */}
}
