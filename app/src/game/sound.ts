import { useEffect, useRef } from 'react'

type Cue='switch'|'choose'|'done'|'poor'|'win'|'lose'|'next'
const tunes:Record<Cue,number[]>={
 switch:[784,1046],choose:[587],done:[523,659,784],poor:[523,440],
 win:[523,659,784,1046,1318],lose:[587,493,392],next:[659,880]
}

// Tiny original bell phrases. Create the context on a gesture, never on page load.
export function useBells(){
 const audio=useRef<AudioContext|null>(null)
 const active=useRef(new Set<OscillatorNode>())
 const hush=()=>{
  const set=active.current
  for(const node of set)node.stop()
  set.clear()
 }
 useEffect(()=>()=>{hush();void audio.current?.close().catch(()=>{});audio.current=null},[])
 return (cue:Cue,enabled:boolean)=>{
  if(!enabled){hush();return}
  if(!window.AudioContext)return
  try{
   const ctx=audio.current??(audio.current=new AudioContext())
   if(ctx.state==='suspended')void ctx.resume().catch(()=>{})
   if(cue!=='choose')hush()
   const step=cue==='win'||cue==='lose'?.108:.079
   tunes[cue].forEach((frequency,i)=>{
    const start=ctx.currentTime+i*step
    const osc=ctx.createOscillator(),gain=ctx.createGain(),set=active.current
    osc.type='sine'
    osc.frequency.setValueAtTime(frequency,start)
    gain.gain.setValueAtTime(.0001,start)
    gain.gain.exponentialRampToValueAtTime(cue==='choose'?.025:.063,start+.009)
    gain.gain.exponentialRampToValueAtTime(.0001,start+(cue==='choose'?.095:.33))
    osc.connect(gain);gain.connect(ctx.destination)
    set.add(osc)
    osc.onended=()=>{set.delete(osc);osc.disconnect();gain.disconnect()}
    osc.start(start);osc.stop(start+.35)
   })
  }catch{ /* Playback availability never affects a turn. */ }
 }
}
