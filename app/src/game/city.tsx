import { memo, useLayoutEffect, useMemo, useRef, type CSSProperties, type ReactNode } from 'react'
import { X, ArrowRight } from 'lucide-react'
import type { Decision, Id, Point } from './engine'

const ink='#19384a',cream='#ffefc9',roof='#c74229',darkRoof='#883329',gold='#ffbc35',teal='#327c7a'
const list=(n:number,fn:(i:number)=>ReactNode)=>Array.from({length:n},(_,i)=>fn(i))
const place=(x:number,y:number,s=1)=>'translate('+x+' '+y+') scale('+s+')'
const pts=(ar:number[][])=>ar.map(a=>a.join(',')).join(' ')
const left=(w:number)=>'matrix(1 .5 0 1 '+(-w)+' '+(-w/2)+')'
const right='matrix(1 -.5 0 1 0 0)'
const use=(name:string,x=0,y=0,s=1)=><use href={'#kc-'+name} transform={place(x,y,s)}/>

export function Kipferl(){
 return <g strokeLinejoin="round" strokeLinecap="round">
  <path d="M-39 17C-49 10-53-16-30-21Q-23-33-14-29C-9-40 9-40 14-29Q23-33 30-21C53-16 49 10 39 17Q30 15 31 7Q28-2 22 0Q15 6 9 2Q0 6-9 2Q-15 6-22 0Q-28-2-31 7Q-30 15-39 17Z" fill="#e4771b" stroke="#74381d" strokeWidth="3.5"/>
  <path d="M-42 9Q-53-15-30-20Q-24-32-14-27Q-2-43 14-27Q25-32 31-20Q52-13 42 10L32 2Q27-11 20-5L8-3H-8L-20-5Q-27-11-32 2Z" fill={gold}/>
  <path d="M-14-29L-8 1M14-29L8 1M-30-21L-22 0M30-21L22 0M-44-11L-33-1M44-11L33-1" stroke="#b6561d" strokeWidth="2.6" fill="none"/>
  <path d="M-31-13L-30-9M-21-20L-19-14M-5-26Q-1-30 6-27M22-20L21-15M35-13L33-7" stroke="#ffed9b" strokeWidth="4" fill="none"/>
 </g>
}

function Symbols(){
 return <defs>
  <pattern id="kc-tiles" patternUnits="userSpaceOnUse" width="17" height="13" patternTransform="rotate(26)">
   <path fill="#28595e" d="M0 0H17V13H0Z"/><path fill="#f3ae5e" d="M0 4L8 9L17 4V0L8 5L0 0Z"/>
   <path fill="var(--town-cornice,#ffefc9)" d="M0 9L8 13L17 9V7L8 11L0 7Z"/>
  </pattern>
  <pattern id="kc-bricks" patternUnits="userSpaceOnUse" width="17" height="10">
   <path d="M0 0H17M0 5H17M5 0V5M13 5V10" fill="none" stroke="#fddca0" strokeWidth="1.25" opacity=".58"/>
  </pattern>
  <pattern id="kc-paper" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(29)">
   <path d="M0 0V7" stroke="#5d4a3a" strokeOpacity=".06" strokeWidth="2"/>
  </pattern>
  <pattern id="kc-current" patternUnits="userSpaceOnUse" width="80" height="44" patternTransform="rotate(25)">
   <path d="M-3 9L18 9M24 9L31 9M55 15H69M35 32H68M47 25H55M1 35H16" stroke="var(--town-current,#b4e3d1)" strokeWidth="2.2" strokeLinecap="round" opacity=".63"/>
  </pattern>
  <linearGradient id="kc-water" x1="0" x2="1" y1="0" y2="1"><stop stopColor="var(--town-canal,#52b7af)"/><stop offset="1" stopColor="var(--town-water,#62bbb2)"/></linearGradient>
  <radialGradient id="kc-ground"><stop stopColor="var(--town-court,#ffe7b6)"/><stop offset="1" stopColor="var(--town-periphery,#efca91)"/></radialGradient>
  <g id="kc-bush">
   <ellipse cx="4" cy="-2" rx="14" ry="5" fill="var(--town-shadow,#563722)" opacity=".18"/>
   <path d="M-12-5Q-15-14-6-15Q-2-24 6-17Q15-18 12-6Q6 0-12-5" fill="var(--town-tree,#327559)"/>
   <path d="M-12-6Q-15-16-6-15Q-2-24 6-17Q2-16 3-10L-6-6Z" fill="var(--town-foliage,#8da548)"/>
  </g>
  <g id="kc-tree">
   <ellipse cx="8" cy="-2" rx="18" ry="5" fill="var(--town-shadow,#473a24)" opacity=".19"/>
   <path d="M-1 0L-3-18H3L1 0Z" fill="#75432e"/>
   <path d="M-10-12C-20-13-22-21-18-27Q-22-38-11-39Q-8-51 3-48Q15-48 14-39Q25-35 19-25Q23-14 10-13Q5-5-10-12" fill="var(--town-tree,#2b7160)"/>
   <path d="M-10-13Q-22-18-17-26Q-21-39-11-39Q-8-51 3-48Q16-47 13-38L6-34Q9-26 1-26Q0-17-9-21Z" fill="var(--town-foliage,#759b4b)"/>
   <path d="M-13-26Q-21-37-9-38Q-7-48 3-47L-2-40Q-11-38-13-26" fill="var(--town-leaf,#c6c968)"/>
   <path d="M1-36L4-37M-8-30L-6-31M10-25L14-27" stroke="var(--town-leaf,#b0bd53)" strokeWidth="2.5" strokeLinecap="round"/>
  </g>
  <g id="kc-tree2">
   <ellipse cx="8" cy="0" rx="15" ry="4" fill="var(--town-shadow,#47381c)" opacity=".2"/>
   <path d="M-1 0L-2-24H2L2 0Z" fill="#75432e"/>
   <path d="M-2-9C-21-13-10-64-1-67C7-68 21-14 5-10Z" fill="var(--town-tree,#206b62)"/>
   <path d="M-5-12C-16-25-9-59-1-67C3-62 1-21-5-12" fill="var(--town-foliage,#58946a)"/>
   <path d="M-9-46L-6-51M-4-38L-1-41M-7-33L-4-34" stroke="var(--town-leaf,#9bb072)" strokeWidth="2.3" strokeLinecap="round"/>
  </g>
  <g id="kc-yellow">
   <ellipse cx="9" cy="-2" rx="17" ry="5" fill="var(--town-shadow,#624528)" opacity=".18"/>
   <path d="M-2 0V-22H2V0Z" fill="#784c37"/>
   <ellipse cy="-28" rx="18" ry="20" fill="#d47a27"/>
   <ellipse cy="-33" cx="-4" rx="16" ry="18" fill="var(--town-ochre,#eaae30)"/>
   <path d="M-18-34Q-15-48 1-49" fill="none" stroke="#ffe075" strokeWidth="4"/>
  </g>
  <radialGradient id="kc-lamp-halo"><stop stopColor="#ffe7a4" stopOpacity=".95"/><stop offset=".37" stopColor="#ffc055" stopOpacity=".44"/><stop offset="1" stopColor="#ffc766" stopOpacity="0"/></radialGradient>
  <g id="kc-lamp">
   <circle className="kc-nightlight" cx="12" cy="-31" r="32" fill="url(#kc-lamp-halo)"/>
   <ellipse className="kc-nightlight" cx="9" cy="-1" rx="32" ry="15" fill="url(#kc-lamp-halo)" opacity=".55"/>
   <path d="M0 0V-33Q0-37 5-37H12" fill="none" stroke={ink} strokeWidth="2.5"/>
   <path d="M-4 0H4L2-7H-2L-4 0M6-33L10-38H14L18-33Z" fill={ink}/>
   <circle cx="12" cy="-31" r="3" fill="#ffffdd"/>
  </g>
  <g id="kc-window">
   <path d="M0-14H10V0H0Z" fill="var(--town-glass,#385563)" stroke="var(--town-frame,#fff1d2)" strokeWidth="1.8"/>
   <path d="M-1-14H11M-1 0H11" stroke="var(--town-frame,#ffefc9)" strokeWidth="2"/>
   <path d="M5-14V-1M0-9H10" stroke="var(--town-frame,#e4d6aa)" strokeWidth="1"/>
  </g>
  <g id="kc-crate">
   <path d="M0 0L-15-7V-22L0-15Z" fill="#e0a455"/>
   <path d="M0 0L16-8V-23L0-15Z" fill="#a66432"/>
   <path d="M-15-22L0-15L16-23L2-30Z" fill="#f8cd7c"/>
   <path d="M-8-26L8-19V-11M-14-17L-2-11M-14-12L-2-7" stroke="#995126" fill="none" strokeWidth="1.8"/>
  </g>
  <g id="kc-wheel"><circle r="7" fill="#192d3b"/><circle r="3.4" fill="#edd4ae"/><circle r="1.5" fill="#8a6c45"/></g>
  <g id="kc-car">
   <ellipse cx="3" cy="5" rx="24" ry="5" fill="var(--town-shadow,#6a4b2b)" opacity=".2"/>
   <path d="M-20 1V-9L-16-13L-10-20H6L12-10H18Q22-10 22-4V1Z" fill="currentColor"/>
   <path d="M-13-11L-9-18H-4V-11H-13M-1-18H5L10-11H-1Z" fill={ink}/>
   <path d="M-20-3H22" stroke="var(--town-cornice,#ffefc9)" strokeWidth="2"/>
   {use('wheel',-11,0,.7)}{use('wheel',12,0,.7)}
  </g>
  <g id="kc-person">
   <ellipse cx="3" cy="0" rx="6" ry="2" fill="var(--town-shadow,#5f321c)" opacity=".16"/>
   <path d="M-3-10L-4-1M2-10L4-1" stroke={ink} strokeWidth="3" strokeLinecap="round"/>
   <path d="M-6-8L-4-18L3-18L6-8Z" fill="currentColor"/>
   <circle r="4" cy="-21" fill="#e59b63"/>
   <path d="M-4-21Q-5-27 1-26Q4-26 5-22L-1-23L-3-19" fill="#503726"/>
  </g>
  <g id="kc-table">
   <path d="M0 0V-14" stroke={ink} strokeWidth="3"/>
   <ellipse cy="-14" rx="15" ry="7" fill="#fcf1d2" stroke="#c89d60" strokeWidth="1.5"/>
   <path d="M0-14V-48" stroke="#77482e" strokeWidth="2"/>
   <path d="M-23-36L0-50L23-36Q17-23 0-28Q-15-24-23-36Z" fill="#c54227"/>
   <path d="M0-50L-16-31L-8-28L0-50L5-27L15-30Z" fill="#fff3cd"/>
   <circle cy="-49" r="2" fill={gold}/>
  </g>
  <g id="kc-treegroup">{use('bush',-15,0)}{use('tree2',16,-9,.92)}{use('tree',-3,1,1.1)}{use('yellow',20,8,.75)}</g>
 </defs>
}

type BlockProps={
 x:number;y:number;s?:number;w?:number;d?:number;h?:number;primary?:string;shade?:string;cap?:string;
 crown?:number; details?:ReactNode;front?:ReactNode;side?:ReactNode;floor?:boolean
}
function roofPlane(w:number,d:number,h:number,r:number,cap:string){
 const xx=d/2,yy=-h-d/4-r
 return <>
  <polygon points={pts([[5,-h-1],[d+5,-h-d/2-1],[xx,yy]])} fill="var(--town-wall-shadow,#b77b54)"/>
  <polygon points={pts([[0,-h],[d,-h-d/2],[xx,yy+3]])} fill="var(--town-cornice,#ffefc9)"/>
  <polygon points={pts([[-w-5,-h-w/2],[2,-h+2],[xx,yy],[xx-w-5,yy-w/2]])} fill={cap}/>
  <path d={'M'+(-w-5)+' '+(-h-w/2)+'L2 '+(-h+2)+'L'+xx+' '+yy+'L'+(d+4)+' '+(-h-d/2)} fill="none" stroke="var(--town-roof-edge,#723d30)" strokeWidth="2" strokeLinejoin="round"/>
  <path d={'M'+xx+' '+yy+'l'+(-w-5)+' '+(-w/2)} fill="none" stroke="var(--town-cornice,#ffefc9)" strokeWidth="2.5"/>
  {list(Math.ceil(w/10),i=><path key={i} d={'M'+(xx-i*10-1)+' '+(yy-i*5+2)+'l'+(-xx+2)+' '+(d/4+r-3)} stroke={ink} strokeWidth="1.3" opacity=".16"/>)}
  <circle cx={xx} cy={-h-d/4-r*.37} r={Math.min(5,r*.22)} fill={ink}/>
 </>
}
function Windows({n,rows=2,w,h}:{n:number;rows?:number;w:number;h:number}){
 return <>{list(n,x=> <g key={x}>{list(rows,y=> <g key={y} className={(x*5+y*3+Math.floor(h))%7<3?'kc-asleep':undefined}>{use('window', (x+.5)*w/n-5, -(y+.26)*(h/rows)-2,Math.min(1.05,w/(n*14),h/(rows*19)))}</g>)}</g>)}</>
}
function Block({x,y,s=1,w=78,d=48,h=60,primary='var(--town-wall-d,#ffe1a7)',shade='var(--town-wall-shade,#d89768)',cap='var(--town-roof-3,#487478)',crown=15,details,front,side,floor=false}:BlockProps){
 return <g transform={place(x,y,s)}>
  <polygon points={pts([[-w-9,-w/2],[6,9],[d+34,-d/2-5],[d-w+1,-(w+d)/2-12]])} fill="var(--town-shadow,#8a5e3a)" opacity=".27"/>
  <g transform={left(w)}>
   <rect y={-h} width={w} height={h} fill={primary}/>
   <path d={'M0 -3H'+w+'M0 '+(-h+4)+'H'+w} stroke="var(--town-trim,#b07447)" strokeWidth="4" opacity=".58"/>
   {floor?<path d={'M0 '+(-h/2)+'H'+w} stroke="var(--town-cornice,#ffefc9)" strokeWidth="3"/>:null}
   {front??<Windows n={Math.floor(w/20)} w={w} h={h}/>}
  </g>
  <g transform={right}>
   <rect y={-h} x="0" width={d} height={h} fill={shade}/>
   <path d={'M0 -3H'+d+'M0 '+(-h+4)+'H'+d} stroke="var(--town-trim,#88573e)" strokeWidth="4" opacity=".5"/>
   {side??<Windows n={Math.floor(d/20)} w={d} h={h}/>}
  </g>
  {crown?roofPlane(w,d,h,crown,cap):null}
  {details}
 </g>
}
const palettes=[
 ['var(--town-wall-a,#ffe6ad)','var(--town-wall-shade,#e3ad71)','var(--town-roof-1,#cc6242)'],['var(--town-wall-a,#ffdda0)','var(--town-wall-shade,#cf8c57)','var(--town-roof-3,#396b71)'],['var(--town-wall-b,#edd3a4)','var(--town-wall-d,#c68c5e)','var(--town-roof-3,#477276)'],
 ['var(--town-wall-c,#eea579)','var(--town-brick,#bd734e)','var(--town-roof-2,#b94827)'],['var(--town-wall-b,#ffedbc)','var(--town-wall-shade,#daa775)','var(--town-roof-3,#718a79)'],['var(--town-wall-c,#fece8f)','var(--town-wall-shadow,#cf8061)','var(--town-roof-1,#d25b31)']
]
function Houses({x,y,n=2,variant=0,s=1}:{x:number;y:number;n?:number;variant?:number;s?:number}){
 return <g transform={place(x,y,s)}>{list(n,i=>{
  const [col,dark,tile]=palettes[(i+variant)%6]
  return <Block key={i} x={i*76} y={38*i} primary={col} shade={dark} cap={tile} h={44+(variant*3+i*8)%25} crown={12+(variant+i)%6} floor/>
 })}</g>
}
function Plane({x,y,w,d,color}:{x:number;y:number;w:number;d:number;color:string}){
 return <polygon points={pts([[x-w,y-w/2],[x,y],[x+d,y-d/2],[x+d-w,y-(d+w)/2]])} fill={color}/>
}
function Roadwork(){
 const water='M504-70C741 115 442 185 643 316S834 435 880 599S1049 653 1155 862'
 const main='M-125 188L480 490L1205 853M-126 793L800 330L1454 3M-174-157L1374 617M304 838L1390 295M-129 25L900 540M-218 513L969-80'
 const diagonal='M-121 132L275 330L915 10M-20 728L351 544L892 815M948 843L1301 666M-30 80L214-42M701 384L1081 574M236 111L508-25M999 431L1225 318M296 839L43 712M1128 660L1304 572M38 696L310 832'
 const southern='M-130 360L847 848'
 return <>
  <rect width="1200" height="780" fill="url(#kc-ground)"/>
  <path d="M-30-10H277L161 52L24 118L-30 95ZM939-10H1210V173L1090 217L928 140L827 70Z" fill="var(--town-park,#aec47d)"/>
  <Plane x={949} y={264} w={208} d={271} color="var(--town-park,#a6c478)"/>
  <Plane x={785} y={461} w={119} d={127} color="var(--town-grass,#bbcf83)"/>
  <Plane x={194} y={596} w={183} d={168} color="var(--town-park,#b4c77c)"/>
  <Plane x={1020} y={730} w={171} d={188} color="var(--town-grass,#c6ca7a)"/>
  <Plane x={480} y={829} w={171} d={203} color="var(--town-grass,#afbd75)"/>
  <g strokeLinejoin="round" strokeLinecap="round" fill="none">
   <path d={diagonal} stroke="var(--town-lane,#fff0cc)" strokeWidth="21"/>
   <path d={water} stroke="var(--town-pavement,#b99069)" strokeWidth="98"/>
   <path d={water} stroke="var(--town-lane,#fee9bf)" strokeWidth="90"/>
   <path d={water} stroke="var(--town-riverwall,#296d72)" strokeWidth="75"/>
   <path d={water} stroke="url(#kc-water)" strokeWidth="68"/>
   <path d={water} stroke="url(#kc-current)" strokeWidth="68"/>
   <path d={main} stroke="var(--town-pavement,#d4ae7d)" strokeWidth="43"/>
   <path d={main} stroke="var(--town-street,#fff3d4)" strokeWidth="36"/>
   <path d={main} stroke="var(--town-paint,#dfc292)" strokeWidth="2.5" strokeDasharray="9 12"/>
   <path d={southern} stroke="var(--town-street,#fbedca)" strokeWidth="32"/>
   <path d={southern} stroke="var(--town-rail,#b19774)" strokeWidth="15" strokeDasharray="2 8"/>
   <path d={southern} stroke="var(--town-rail,#8b785e)" strokeWidth="12"/>
   <path d={southern} stroke="var(--town-paint,#feeac7)" strokeWidth="7"/>
   <path d="M970 31Q1024-7 1128 32T1125 171L970 249Q851 201 912 148Z" stroke="var(--town-path,#f2dfa0)" strokeWidth="11"/>
   <path d="M950 715Q1090 681 1098 616M52 398L314 528M989 92Q1098 111 1204 18" stroke="var(--town-path,#ffe9bd)" strokeWidth="10"/>
  </g>
  <rect width="1200" height="780" fill="url(#kc-paper)" opacity=".72"/>
 </>
}

function Wheel(){
 return <g transform="translate(1046 109)">
  <ellipse cx="4" cy="99" rx="88" ry="18" fill="#5b6949" opacity=".23"/>
  <path d="M-42 91L0-6L42 91M-53 96H52" stroke="var(--town-wheel-frame,#365267)" strokeWidth="8" fill="none" strokeLinejoin="round"/>
  <g className="kc-ferris">
   <circle className="kc-nightlight" r="77" fill="none" stroke="#ffe199" strokeWidth="4" strokeDasharray="1 9" strokeLinecap="round"/>
   <circle r="81" stroke="var(--town-wheel,#a9482a)" strokeWidth="5" fill="none"/><circle r="73" stroke="var(--town-bulbs,#d88a56)" strokeWidth="3" fill="none"/>
   {list(13,i=>{
    const ang=i/13*2*Math.PI,x=Math.sin(ang)*79,y=-Math.cos(ang)*79
    return <g key={i}>
     <path d={'M0 0L'+x+' '+y} stroke="var(--town-wheel-frame,#8f6f57)" strokeWidth="2"/>
     <g transform={'translate('+x+' '+y+')'}><g className="kc-cabin">
      <rect x="-10" y="-3" width="20" height="15" fill="#ca3e24" rx="2"/>
      <path d="M-10-3H10M-8 3H8" stroke="var(--town-cornice,#ffefc9)" strokeWidth="2.5"/><path d="M-3 0V5M3 0V5" stroke={roof} strokeWidth="2"/>
     </g></g>
    </g>
   })}
  </g>
  <circle r="9" fill="#f2b74c" stroke={roof} strokeWidth="4"/>
  <path d="M-33 67L32 67L-22 44H20" stroke="var(--town-wheel-frame,#365267)" strokeWidth="3" fill="none"/>
 </g>
}
function Stephansdom(){
 return <g transform="translate(423,190) scale(.93)">
  <Block x={-2} y={-4} w={98} d={69} h={44} primary="var(--town-spire,#f3cd8e)" shade="var(--town-spire-side,#c68857)" crown={43} cap="url(#kc-tiles)"
   front={<>{list(5,n=><g key={n} transform={place(n*18+5,-5)}><path d="M0 0V-22Q0-29 5-34Q10-29 10-22V0" fill="var(--town-bulbs,#4a5554)"/><path d="M5-28V0" stroke="var(--town-cornice,#ffefc9)" strokeWidth="2"/></g>)}</>}/>
  <g transform="translate(-79 -50) scale(.63)"><Spire/></g>
  <g transform="translate(4 -4)"><Spire/></g>
  <g transform="translate(40 -19) scale(.55)"><Spire/></g>
 </g>
}
function Spire(){
 return <g>
  <path d="M-22-6L0 6L21-5V-71L16-76V-103L11-112L0-172L-11-112L-17-103V-76L-22-71Z" fill="var(--town-spire,#efd29a)" stroke="#965632" strokeWidth="1.5"/>
  <path d="M0 6L21-5V-71L16-76V-103L11-112L0-172Z" fill="var(--town-spire-side,#ac754a)"/>
  <path d="M-23-72L0-60L22-71M-20-77L0-66L18-75M-16-104L0-94L18-103M-23-24L0-14L22-24" stroke="var(--town-cornice,#ffefc9)" strokeWidth="3" fill="none"/>
  {[-13,0,13].map(x=><path key={x} transform={'translate('+x+' '+(x===0?0:-7)+')'} d="M-3-23V-45L0-54L3-45V-23Z" fill="var(--town-bulbs,#374b4c)"/>)}
  <path d="M-11-105L0-160L11-105L0-101Z" fill="var(--town-dome,#4b7772)"/>
  <path d="M0-151V-181M-5-177H5M-5-160H5M-9-142H9M-11-123H11" stroke="#705135" strokeWidth="2"/>
  <circle cy="-169" r="3" fill={gold}/><path d="M-21-70L-19-98L-15-72M-3-60L0-88L3-60M15-72L19-97L23-70" stroke="#8c643e" fill="var(--town-cornice,#ffefc9)"/>
  <circle cx="-8" cy="-86" r="6.5" fill={ink} stroke="var(--town-cornice,#ffefc9)" strokeWidth="2"/><path d="M-8-91V-86L-5-84" fill="none" stroke={gold} strokeWidth="1.5"/>
 </g>
}

function Mill(){
 return <g transform="translate(190,291)">
  {[-72,-38,-4].map((x,i)=><g key={i} transform={place(x,Math.floor(-56+i*8))}>
   <ellipse rx="25" ry="10" cy="0" fill="#946445" opacity=".26"/>
   <path d="M-22 0V-87H22V0Q1 17-22 0Z" fill="var(--town-mill,#f3d9ae)"/>
   <path d="M8 5V-83L22-88V0Q17 4 8 5" fill="var(--town-mill-shade,#b89570)"/>
   <path d="M-22-70Q-3-54 22-70M-22-30Q-3-14 22-30" stroke="var(--town-mill-shade,#ad8054)" fill="none" strokeWidth="3"/>
   <path d="M-24-87L0-108L24-87Q0-73-24-87Z" fill="#2f746a"/>
   <path d="M0-108L24-87Q16-80 8-82Z" fill="#204b52"/>
   <path d="M-16-5V-85M-8-3V-82" stroke="var(--town-frame,#fff1d2)" strokeWidth="2"/>
   <path d="M-16-8V-84M-8-6V-81" stroke="#725438" strokeWidth="2" strokeDasharray="2 5"/>
  </g>)}
  <Block x={22} y={-3} w={104} d={64} h={51} primary="var(--town-storefront,#f7c874)" shade="var(--town-store-shade,#c47536)" cap="#c73e2c" crown={19}
   front={<><Windows n={5} w={104} h={51}/><path d="M38-2V-21Q51-31 63-21V-2Z" fill={ink}/></>}
  />
  <Block x={54} y={-19} w={45} d={34} h={92} primary="var(--town-store-shade,#dd8748)" shade="var(--town-brick,#ab5841)" cap="var(--town-brick,#934230)" crown={25}
   front={<>
    <path d="M1-90H44V-3H1Z" fill="url(#kc-bricks)"/>
    {use('window',5,-9)}{use('window',29,-9)}
    <circle cx="23" cy="-59" r="17" fill="#fff3cd" stroke="#874425" strokeWidth="2.5"/>
    <path d="M23-45V-69M23-49L15-56M23-49L31-56M23-55L15-62M23-55L31-62M23-61L16-68M23-61L30-68" stroke="#ce7b18" strokeWidth="3.3" strokeLinecap="round" fill="none"/>
   </>}/>
  {use('crate',-69,-19,.95)}{use('crate',-53,-10)}{use('crate',-53,-26)}
  <g color={teal}>{use('person',-12,-4)}</g>
 </g>
}
function Drapes({n=10,c=roof}:{n?:number;c?:string}){
 return <g>
  {list(n,i=><g key={i} transform={place(10*i,0)}>
   <path d="M0 0H10L3 15V18Q-2 23-7 18V15Z" fill={i%2?cream:c}/>
   <path d="M-7 15H3V18Q-2 23-7 18Z" fill="#6c361d" opacity=".22"/>
  </g>)}
 </g>
}
function ShopFront(){
 return <>
  <path d="M6-42H111V-7H6Z" fill="var(--town-bulbs,#244654)" stroke="#6b392c" strokeWidth="3"/>
  <path d="M11-37H40V-13H11M77-37H106V-13H77" fill="#ffbe54"/>
  <path d="M10-25H40M77-25H106" stroke="#96582f" strokeWidth="3"/>
  <path d="M47-5V-39H69V-5" fill="#88502f" stroke="#fde1a0" strokeWidth="2"/><rect x="50" y="-35" width="15" height="19" fill="#fac779"/>
  {list(3,i=><g key={i}>
    <ellipse cx={16+i*9} cy="-17" rx="4" ry="3" fill="#b9521e"/>
    <ellipse cx={82+i*9} cy="-17" rx="4" ry="3" fill="#b9521e"/>
  </g>)}
  <g transform="translate(1 -54)"><Drapes n={12}/></g>
  <g transform="translate(1 -53)"><Windows w={120} n={4} h={25} rows={1}/></g>
 </>
}
function Bakery(){
 return <g transform="translate(458,463)">
  <Plane x={-10} y={8} w={164} d={138} color="var(--town-yard,#d5aa74)"/>
  <Block x={31} y={-42} w={174} d={74} h={48} primary="var(--town-storefront,#f3d49a)" shade="var(--town-store-shade,#cb8a4c)" cap="var(--town-roof-1,#b3452a)" crown={18}/>
  <g transform="translate(48 -95)">
   <path d="M-10 0V-73H10V0Z" fill="#bd5534"/><path d="M0 0V-74H9V0" fill="#873c2e"/>
   {[-71,-48,-25].map(y=><path key={y} d={'M-10 '+y+'H10'} stroke="#fbdfae" strokeWidth="6"/>)}
   <ellipse cy="-76" rx="11" ry="4" fill={ink}/>
   {list(3,i=><circle className="kc-smoke" key={i} cy="-82" r="8" style={{animationDelay:-i*1.6+'s'}} fill={cream}/>)}
  </g>
  <Block x={0} y={0} w={120} d={95} h={85} primary="var(--town-storefront,#ffda91)" shade="var(--town-store-shade,#d98f4e)" crown={29} cap={roof}
    front={<ShopFront/>} side={<>
     <rect x="16" y="-43" width="62" height="42" fill="#283f43" stroke="var(--town-cornice,#ffefc9)" strokeWidth="4"/>
     <path d="M13-43H82L93-38L25-38Z" fill="#28736e"/>
     <g transform="translate(0 -46)"><Windows n={4} w={95} h={36} rows={1}/></g>
     <path d="M20-18H73M20-28H73M20-8H73" stroke="#b37a47" strokeWidth="6" strokeDasharray="10 3"/>
    </>}/>
  <g transform="translate(-41 -135) skewY(10)">
   <path d="M-25 16V35M23 15V35" stroke={ink} strokeWidth="4"/>
   <Kipferl/>
  </g>
  {use('crate',55,-16)}{use('crate',72,-24)}{use('crate',72,-40)}
  <g transform="translate(-75 -9)" color="#f0ebdd">
   {use('person',0,0,1.3)}
   <path d="M-6-28V-33Q-11-40-4-40Q-1-45 3-40Q10-40 6-33L5-29" fill="#fff8e4"/>
   <path d="M-6-23H6M-4-22L2-17" stroke={roof} strokeWidth="3"/>
  </g>
  {use('bush',-126,-36)}{use('lamp',-13,6)}
 </g>
}
function Depot(){
 return <g transform="translate(811 292)">
  <Plane x={-3} y={14} w={178} d={127} color="var(--town-yard,#cfa36f)"/>
  <Block x={-9} y={-13} w={135} d={88} h={63} crown={19} cap={teal} primary="var(--town-wall-a,#e9dcc0)" shade="var(--town-wall-shade,#b3a68e)"
   front={<>
    {list(3,x=><g key={x} transform={place(x*43+8,0)}>
      <rect x="-2" y="-41" width="35" height="41" fill="#f5ba40"/>
      <rect y="-36" width="31" height="36" fill="#294556"/>
      <path d="M1-31H30M1-25H30M1-19H30M1-13H30M1-7H30" stroke={x===1?'#345262':'#699898'} strokeWidth="5"/>
      <rect x="3" y="-55" width="26" height="8" fill={ink}/>
      <path d="M13-55V-46M21-55V-46" stroke="#d3ceb3" strokeWidth="2"/>
     </g>)}
     <path d="M0-3H135" stroke={ink} strokeWidth="5"/>
    </>}
    side={<>
      <Windows w={88} h={27} n={4} rows={1}/>
      <g transform="translate(44 -39)"><path d="M-24-9H0V-16L20 0L0 15V8H-24Z" fill="#d64528" stroke="var(--town-cornice,#ffefc9)" strokeWidth="2"/></g>
    </>}/>
  {use('crate',-85,-31)}{use('crate',-68,-23)}{use('crate',-67,-39)}
  {use('crate',53,-18,.9)}{use('crate',67,-25,.9)}{use('crate',67,-39,.9)}
  <g transform="translate(-17 -5) skewY(18)">
   <path d="M-21-2V-21M-8-20V-4H12V-28H-5V-18L-21-22" fill="none" stroke={ink} strokeWidth="3"/>
   <path d="M-26-1V-19H-10L-7-10H11V-1" fill="#f4a91d" stroke="#754325" strokeWidth="1.4"/>
   {use('wheel',-17,0,.7)}{use('wheel',6,0,.9)}
   <path d="M13-29V1H31" stroke={ink} strokeWidth="3" fill="none"/>
  </g>
  {use('lamp',88,-37)}
 </g>
}
function Cafe(){
 return <g transform="translate(1051 421)">
  <Plane x={-1} y={23} w={162} d={121} color="var(--town-yard,#e2b378)"/>
  <Block x={0} y={0} w={125} d={83} h={94} primary="var(--town-cafe,#ffe5ab)" shade="var(--town-store-shade,#d9a467)" floor cap="var(--town-dome,#345b62)" crown={26}
   front={<>
    <path d="M2-8H121V-39H2Z" fill={ink}/>
    {list(5,i=><path key={i} d={'M'+(7+i*22)+'-9V-30q8-11 16 0V-9Z'} fill="#f3b04b"/>)}
    <path d="M0-45H123M0-82H123" stroke="#fff7d1" strokeWidth="4"/>
    <g transform="translate(4 -48)"><Drapes n={11} c={teal}/></g>
    {list(5,i=><g key={i} transform={place(9+i*22,-56,1.4)}>{use('window')}</g>)}
   </>} side={<><Windows w={83} h={91} n={4} rows={3}/></>}/>
  <g transform="translate(-4 -17)">
   <path d="M-16 7L-29-4V-84L-15-97H15L27-84V-3L18 7Z" fill="var(--town-storefront,#f5d399)" stroke="#b67c50" strokeWidth="2"/>
   <path d="M15-91L27-84V-4L15 7" fill="#dca46c"/>
   <path d="M-29-74H27M-29-39H27M-26-7H24" stroke="var(--town-cornice,#ffefc9)" strokeWidth="5"/>
   {[-58,-31].map(y=><g key={y} transform={place(-10,y+11,1.32)}>{use('window')}{use('window',13,0)}</g>)}
   <path d="M-32-82Q-33-108-4-126L-1-141L3-126Q29-110 31-82Q2-68-32-82Z" fill="#1e6d6c" stroke="#254450" strokeWidth="2"/>
   <path d="M-22-87Q-17-111-5-121M-4-80Q-3-110-1-120M14-80Q13-112 2-119" stroke="#77a688" fill="none" strokeWidth="3"/>
   <circle cy="-142" r="4" fill={gold}/>
  </g>
  {use('table',-65,-8,1.1)}{use('table',-112,-27,.93)}{use('table',47,-1,1.04)}
  <g color={redCar}>{use('person',-36,-4)}</g>{use('bush',13,14)}{use('lamp',87,-15)}
 </g>
}
const redCar='#bc3221'
function MarketStall({x,y,c}:{x:number;y:number;c:string}){
 return <g transform={place(x,y,.86)}>
  <path d="M-42-21L4 2L38-14L-9-38Z" fill="#7c4c31" opacity=".25"/>
  <path d="M-39-22V-54M10 1V-30M32-12V-42" stroke="#854522" strokeWidth="4"/>
  <path d="M-44-31L9-5L35-18L-17-44Z" fill="#834628"/>
  <path d="M-44-31V-18L9 8V-5Z" fill="#c8793f"/>
  <path d="M9 8V-5L35-18V-6Z" fill="#9b5b39"/>
  <path d="M-43-59L-17-72L39-44L12-28Z" fill={c}/>
  <g transform="translate(-41 -61) skewY(26.57)">
   <Drapes c={c} n={6}/>
   {list(8,i=><circle key={i} cx={5+i*6} cy={28-(i%2)*2} r="4.3" fill={['#8bad4c','#f89322','#d44526'][i%3]}/>)}
  </g>
 </g>
}
function Markt(){
 return <g transform="translate(711 692)">
  <Plane x={8} y={48} w={148} d={98} color="var(--town-yard,#cfa375)"/>
  <MarketStall x={-77} y={-15} c={roof}/><MarketStall x={-8} y={17} c={teal}/><MarketStall x={63} y={-9} c={gold}/>
  {use('crate',-53,16)}{use('crate',-37,24)}{use('crate',-53,1)}
  <g color={teal}>{use('person',-16,38)}{use('person',-85,1,.9)}</g>
  <g color={roof}>{use('person',35,14,1.12)}</g>
  {use('lamp',86,7)}
 </g>
}

function riverBank(){
 return <g>
  <g transform="translate(578 192) rotate(107) scale(.8)">
   <path d="M-44 0H-117M-30-13L-65-17M-27 13L-71 17" stroke="#cfecd6" fill="none" strokeWidth="2"/>
   <path d="M-43-13L14-13Q35-12 44 0Q35 12 14 13H-43Z" fill="var(--town-cornice,#ffefc9)" stroke="var(--town-riverwall,#27505e)" strokeWidth="3"/>
   <path d="M-35-10H-6V10H-35Z" fill={redCar}/>
   <path d="M-25-10V10M-16-10V10M-35 0H-6" stroke="var(--town-frame,#fff1d2)" fill="none" strokeWidth="2.3"/>
   <rect x="1" y="-9" width="17" height="18" rx="3" fill={ink}/><rect x="3" y="-7" width="10" height="14" fill="#6ba6a2"/>
  </g>
  {use('tree2',546,137)}{use('tree',524,193,.8)}{use('treegroup',524,247)}{use('tree2',608,371)}
  {use('tree2',691,247)}{use('yellow',673,225,.7)}{use('tree2',663,195,.82)}
  {use('tree',729,469,.8)}{use('bush',748,489)}
  {use('tree2',860,710,1.3)}{use('treegroup',919,739)}
   <path d="M529 250L634 279M635 328L717 370M938 636L977 654" stroke="#efe2b0" strokeWidth="3.6" strokeDasharray="1 9" fill="none"/>
   <g stroke="#775542" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".8">
    {[[554,219,1],[579,190,1],[683,365,-1],[729,390,-1],[805,564,-1],[852,586,-1]].map(([x,y,d],i)=><g key={i} transform={'translate('+x+' '+y+') skewY('+(d*26.565)+')'}>
     <path d="M0-6H84M0 0H84" stroke="#71634e" strokeWidth="2"/>
     <path d="M0-10V1M14-10V1M28-10V1M42-10V1M56-10V1M70-10V1M84-10V1"/>
    </g>)}
   </g>
 </g>
}
function Stadtpark(){
 return <g transform="translate(645 495)">
  <ellipse rx="87" ry="38" fill="var(--town-park,#b9c877)"/>
  <ellipse rx="68" ry="31" fill="var(--town-plaza,#f3da97)"/>
  <ellipse rx="47" ry="21" fill="#a38d6c"/>
  <ellipse cy="-6" rx="47" ry="21" fill="var(--town-cornice,#ffefc9)"/>
  <ellipse cy="-6" rx="40" ry="16" fill="var(--town-water,#69b7ad)"/>
  <path d="M-23-9Q-19-40-3-33M3-33Q19-40 23-9" fill="none" stroke="var(--town-current,#e8ffff)" strokeWidth="2.5" strokeDasharray="4 2"/>
  <path d="M-11-7L-5-32H5L11-7Q0 0-11-7ZM-18-36H18L9-30H-9Z" fill="#9e8a66"/>
  <ellipse rx="19" ry="7" cy="-35" fill="#fff1d3"/>
  <ellipse rx="14" ry="5" cy="-35" fill="var(--town-canal,#58bbb4)"/>
  <path d="M0-37Q-4-60-8-45M0-37Q4-62 8-46" fill="none" stroke="var(--town-current,#e8ffff)" strokeWidth="2.6" strokeLinecap="round"/>
  {use('bush',-62,9)}{use('bush',-49,19)}
  {use('tree2',-55,2,.87)}{use('tree',67,4,.88)}
  <g color={teal}>{use('person',20,21,.94)}</g>
 </g>
}
const City=memo(function City(){
 return <>
  <Symbols/>
  <Roadwork/>
  <g>
   <Houses x={16} y={5} n={3} s={.84}/>
   <Houses x={277} y={1} n={3} s={.78} variant={4}/>
   <Houses x={459} y={37} n={2} s={.7} variant={2}/>
   <Houses x={738} y={-9} n={3} variant={3} s={.88}/>
   <Houses x={18} y={123} n={2} s={.79} variant={2}/>
   <Houses x={237} y={46} n={2} variant={5}/>
   <Houses x={695} y={87} n={2} s={.72} variant={1}/>
   <Houses x={212} y={107} n={2} s={.75} variant={1}/>
   {use('treegroup',137,51,.93)}{use('lamp',243,109,.84)}{use('bush',285,138,.7)}
   {use('tree2',229,152,1.2)}{use('yellow',251,127)}
   {use('treegroup',958,33)}{use('treegroup',1140,58)}{use('tree2',1188,54,1.2)}
   {use('tree',990,67)}
   <Wheel/>
   {use('tree',1137,154,.96)}{use('tree2',1093,222,1.3)}{use('treegroup',1006,229,.93)}
   {use('treegroup',1161,116,.8)}{use('yellow',957,159,.94)}{use('tree',931,143)}
   <Stephansdom/>
   {use('tree',342,166,.9)}{use('tree2',318,172,.93)}{use('tree',455,188,.91)}
   <Houses x={336} y={240} n={1} variant={0} s={.79}/>
   <Houses x={469} y={251} n={1} s={.7} variant={1}/>
   <Houses x={1166} y={210} n={2} s={.96} variant={0}/>
   <Houses x={1126} y={304} n={2} s={.88} variant={1}/>
   <Houses x={536} y={319} n={1} s={.73} variant={5}/>
   {use('treegroup',292,252,.77)}{use('tree2',600,357)}
   {use('tree',339,314,.8)}{use('yellow',319,324,.82)}
   <Houses x={18} y={249} n={1} variant={3} s={.8}/>
   {use('tree',10,282)}{use('tree',77,234,.95)}{use('treegroup',78,291)}
   {riverBank()}
   <Mill/>
   <Depot/>
   {use('treegroup',319,371,.89)}{use('lamp',274,347)}{use('lamp',148,292,.9)}
   {use('yellow',594,404,.82)}{use('treegroup',883,300,.87)}
   <Houses x={65} y={358} n={1} variant={3} s={.78}/>
   <Houses x={-25} y={399} n={3} variant={1} s={1.04}/>
   <g color={teal}>{use('person',216,413)}{use('person',362,484,.87)}</g>
   {use('yellow',265,452,.82)}{use('tree',203,424)}{use('lamp',175,399)}
   <Houses x={1190} y={405} n={1} s={.94} variant={2}/>
   {use('treegroup',1166,401,.91)}{use('lamp',933,375)}
   <Bakery/><Cafe/>
   <Stadtpark/>
   {use('treegroup',772,563,.82)}{use('lamp',836,535,.94)}
   <Houses x={265} y={509} n={2} s={.66} variant={4}/>
   {use('treegroup',195,491,.9)}{use('tree2',156,525,.9)}
   {use('tree',365,525,.85)}{use('yellow',399,497,.74)}
   <Houses x={1204} y={594} n={1} s={.88} variant={4}/>
   <Houses x={1020} y={587} n={2} s={.82} variant={2}/>
   {use('treegroup',977,568)}{use('tree',1130,569)}
   {use('yellow',1182,628)}{use('tree2',1091,635,1.1)}
   <Houses x={1162} y={746} n={2} s={1.1}/>
   <Houses x={297} y={674} n={4} s={.94} variant={1}/>
   <Houses x={488} y={593} n={2} s={.8} variant={2}/>
   {use('tree',375,596)}{use('tree2',411,604,.91)}{use('lamp',300,627)}
   {use('treegroup',584,663,.94)}{use('tree2',629,647,.91)}
   <Markt/>
   <Houses x={36} y={596} n={2} s={1.22} variant={5}/>
   <Houses x={-17} y={702} n={4} s={1.22} variant={2}/>
   <Houses x={74} y={780} n={2} s={1.31} variant={3}/>
   {use('tree2',146,620,1.18)}{use('tree',173,620,1.26)}{use('yellow',212,630,.92)}
   {use('tree2',35,643)}{use('tree',57,658,1.34)}{use('treegroup',234,773,1.46)}
   {use('treegroup',544,718,1.2)}{use('bush',574,731)}{use('lamp',601,720)}
   <Houses x={500} y={843} n={2} s={.88} variant={4}/>
   <Houses x={758} y={828} n={2} s={.92} variant={1}/>
   {use('tree',817,746,1.31)}{use('yellow',872,765)}
   <Houses x={992} y={764} n={2} s={1} variant={3}/>
   {use('tree',1113,671,.85)}{use('tree2',1134,691,1.3)}
   <g color="#216667" transform="translate(331 535) skewY(-26.565)">{use('car')}</g>
   <g color={redCar} transform="translate(275 341) skewY(-26.565)">{use('car',0,0,.7)}</g>
   <g color="#df9133" transform="translate(1113 485) skewY(26.565)">{use('car')}</g>
   <g color={redCar}>{use('person',286,538)}{use('person',520,493)}{use('person',554,681)}{use('person',874,318)}{use('person',398,219)}</g>
   <g color={ink}>{use('person',267,527)}{use('person',355,601)}{use('person',1065,179,.85)}{use('person',580,671,.83)}{use('person',223,333)}</g>
   <path d="M892 65q10-2 17 10q5-10 15-10M920 44q8-2 13 7q4-8 12-10M448 92q7-2 13 8q5-7 11-7" stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none"/>
  </g>
 </>
})

function Tram(){
 return <g>
  <ellipse cx="9" cy="5" rx="66" ry="7" fill="#674b26" opacity=".21"/>
  <path d="M-19-40L-5-61H13L25-40M-32-53H42" stroke="#28444a" strokeWidth="3.4" fill="none"/>
  <path d="M-58-42Q-62-42-62-36V-7Q-62 0-55 0H55Q64 0 64-9V-38Q64-42 57-42Z" fill="#df3825" stroke="#682d22" strokeWidth="2"/>
  <path d="M-62-38H63V-17H-62Z" fill="#fff5db"/>
  {list(9,i=><rect key={i} x={-59+i*13.4} y="-35" width="11" height="14" rx="1" fill="#244558"/>)}
  <path d="M-62-39H63" stroke="#928678" strokeWidth="4.3"/>
  <path d="M-63-8H64" stroke="#fff5db" strokeWidth="2.8"/>
  {use('wheel',-39,0,.84)}{use('wheel',36,0,.84)}
  <circle cx="60" cy="-13" r="3" fill={gold}/>
 </g>
}

export function Lieferwagen({plain=false}:{plain?:boolean}){
 return <g>
  <ellipse cx="4" cy="4" rx="44" ry="9" fill="#63412a" opacity=".24"/>
  <path d="M-39-29Q-39-36-32-37H11Q18-37 23-26L27-18H32Q40-18 40-12V-2H-39Z" fill={plain?'#f5b62a':'#d73322'} stroke={ink} strokeWidth="2.6"/>
  <path d="M-37-29Q-37-35-31-35H9Q16-34 18-31H-30Z" fill={cream} opacity=".68"/>
  <path d="M7-30H16L22-18H7Z" fill={ink} stroke={cream} strokeWidth="1.5"/>
  <path d="M3-31V-7M21-14V-10M-38-9H0" stroke={darkRoof} strokeWidth="1.6"/>
  <path d="M7-13H13M29-13H36M-42-3H-31M30-3H43" stroke={cream} strokeWidth="3.2" strokeLinecap="round"/>
  {plain?<path d="M-22-12V-27M-22-18L-29-24M-22-18L-15-24M-22-13L-29-19M-22-13L-15-19" stroke={cream} strokeWidth="2" fill="none"/>:<g transform="translate(-16 -19) scale(.31)"><Kipferl/></g>}
  {use('wheel',-24,0,1.06)}{use('wheel',21,0,1.06)}
 </g>
}
function CargoBike(){
 return <g strokeLinecap="round" strokeLinejoin="round">
  <ellipse cx="1" cy="3" rx="39" ry="7" fill="#573e2e" opacity=".22"/>
  {[-24,26].map(x=><g key={x}>
   <circle cx={x} r="10.5" stroke={ink} strokeWidth="4" fill="#ffefdb" fillOpacity=".45"/>
   <path d={'M'+x+' -9v18m-9 -9h18'} stroke="#735443" strokeWidth="1.5"/>
   <circle cx={x} r="3" fill={ink}/>
  </g>)}
  <path d="M-25 0L-9-18L-4 0H26L9-22M-23 0H-5L9-21" fill="none" stroke="#a6271b" strokeWidth="3.6"/>
  <path d="M-17-19H-7M2-22H13" stroke={ink} strokeWidth="4.3"/>
  <path d="M-7-13L-4-27H28L30-13Z" stroke={ink} strokeWidth="2" fill={gold}/>
  <path d="M-5-21H28" stroke={cream} strokeWidth="3"/>
  <path d="M-15-20L-5-15L-9-6M-14-19L-19-9L-18 1" stroke={ink} strokeWidth="4.4" fill="none"/>
  <path d="M-19-21L-17-36Q-12-43-6-38L-8-20Z" fill="#c43723" stroke={ink} strokeWidth="2"/>
  <path d="M-12-35L-6-27L5-23" stroke="#ffc98d" strokeWidth="4.4" fill="none"/>
  <circle cx="-10" cy="-44" r="6.8" fill="#ffbb74" stroke="#623c29" strokeWidth="1.6"/>
  <path d="M-17-43Q-19-51-10-52Q-4-53-1-46L-13-45L-14-42Z" fill={teal} stroke={ink} strokeWidth="1.8"/>
 </g>
}
function StreetWeather({kind}:{kind:Decision['event']}){
 if(kind==='detour')return <>
  {[[808,497],[918,389]].map(([x,y])=><g key={x} transform={place(x,y)}>
   <path d="M0-23V0M-8 0H7" stroke={ink} strokeWidth="4" strokeLinecap="round"/>
   <path d="M-21-19V-38H12L24-28L12-18Z" fill={gold} stroke={ink} strokeWidth="2"/>
   <path d="M-14-28H11M5-34L12-28L5-22" fill="none" stroke={ink} strokeWidth="3"/>
  </g>)}
 </>
 if(kind==='rain')return <g>
  <rect width="1200" height="780" fill="#183d5a" opacity=".12"/>
  <g className="kc-showers" opacity=".56" stroke="#fffcf0" strokeWidth="3" strokeLinecap="round">
   {list(98,i=><path key={i} d={'M'+((i*149)%1330)+' '+((i*317)%979-175)+'l-6 15'}/>)}
  </g>
 </g>
 return null
}
function Streamers(){
 return <g>
  {list(31,i=><g key={i} transform={'translate('+((i*193)%1200)+' -40)'}>
   <g className="kc-streamer" style={{animationDelay:i%6*.09+'s'}}>
    <path d="M0 0H13V24H0Z" fill={[gold,cream,roof,teal][i%4]} transform={'rotate('+(i*61)+')'}/>
   </g>
  </g>)}
 </g>
}
const lineIn='M154 327L480 490'
const lineDepot='M480 490L800 330'
const depotToCafe='M480 490L800 330L1060 460'
const cityCafe='M480 490L640 410L900 540L1060 460'
const cityKiosk='M480 490L740 620'
const viaMarket=cityKiosk+'L1060 460'
const viaCafe=cityCafe+'L740 620'

function Moving({track,duration=15,initial=0,still=false,children}:{track:string;duration?:number;initial?:number;still?:boolean;children:ReactNode}){
 const current=useRef<SVGGElement>(null)
 useLayoutEffect(()=>{
  // A new animated route joins a running SVG clock. Restart the three
  // synchronized transforms at the bakery after dispatch.
  if(initial===0&&!still)current.current?.querySelectorAll<SVGAnimationElement>('animateMotion,animateTransform').forEach(node=>node.beginElement?.())
 },[initial,still,track,duration])
 // Keep the roof upright on each segment of an isometric street, including returns.
 const seg=track.slice(1).split('L').map(s=>s.split(' ').map(Number))
 const travel=seg.slice(1).map(([x,y],i)=>{
  const dx=x-seg[i][0],dy=y-seg[i][1]
  return {length:Math.hypot(dx,dy), skew:(Math.atan(dy/dx)*180/Math.PI).toFixed(2),sign:dx<0?-1:1}
 })
 if(still){
  const [[x,y],[u,v]]=seg, t=seg.length===2?.55:.45
  return <g transform={'translate('+(x+(u-x)*t)+' '+(y+(v-y)*t)+') scale('+travel[0].sign+' 1) skewY('+travel[0].skew+')'}>{children}</g>
 }
 const steps={dur:duration+'s',begin:initial+'s',repeatCount:'indefinite'}
 const total=travel.reduce((a,t)=>a+t.length,0)
 let time=0
 const times=[0,...travel.map(seg=>Number(((time+=seg.length)/total).toFixed(5)))].join(';')
 const vals=[...travel,travel[travel.length-1]]
 return <g ref={current}>
  <animateMotion path={track} {...steps} rotate="0"/>
  <g>
   <animateTransform attributeName="transform" type="skewY" keyTimes={times} values={vals.map(s=>s.skew).join(';')} calcMode="discrete" {...steps}/>
   <g>
    <animateTransform attributeName="transform" type="scale" keyTimes={times} values={vals.map(s=>s.sign+' 1').join(';')} calcMode="discrete" {...steps}/>
    {children}
   </g>
  </g>
 </g>
}
function Traces({decision,still,served,locations,id}:{decision:Decision;still:boolean;served:boolean;locations:number;id:Id}){
 const pack=decision.routes
 const lines=pack==='cafe'?[viaCafe]:pack==='market'?[viaMarket]:pack==='depots'?[depotToCafe,cityKiosk]:[cityCafe,cityKiosk]
 const speed=served?3.9:11.5
 const vehicleSpeed=speed*(decision.vehicle==='express'?.75:decision.vehicle==='bike'?1.3:1)
 return <g>
  <Moving track="M-140 355L798 824" duration={26} initial={-9} still={still}><Tram/></Moving>
  {pack!=='depots'&&<path d={lineDepot} fill="none" stroke={teal} strokeWidth="5" strokeDasharray="4 12" strokeLinecap="round" opacity=".64"/>}
  {[lineIn,...lines].map((p,i)=><g key={p}>
   <path d={p} strokeWidth="13" strokeLinejoin="round" fill="none" stroke="var(--town-route,#ffefc9)" strokeLinecap="round"/>
   <path d={p} strokeWidth="7.5" strokeLinejoin="round" fill="none" stroke={i===0?'var(--town-inbound,'+teal+')':i===2&&id===5?'var(--town-alt,#294869)':'var(--town-outbound,'+redCar+')'} strokeDasharray={i===0?'3 10':'14 12'} strokeLinecap="round"/>
  </g>)}
  {[[154,327],[480,490],[1060,460],[740,620],...(pack==='depots'?[[800,330]]:[])].map(([x,y],i)=><g key={i}>
    <circle cx={x} cy={y} r={13} stroke={ink} strokeWidth="3.5" fill="#fff8d8"/>
    <circle cx={x} cy={y} r={6} fill={i===0?teal:redCar}/>
  </g>)}
  {pack==='depots'&&[[800,330],[640,410],[900,540],[602,551],[989,424]].slice(0,locations).map(([x,y],i)=><g key={i} transform={place(x,y-26)}>
    <rect x="-17" y="-14" width="34" height="28" fill={ink} stroke={cream} strokeWidth="3" rx="6"/>
    <text fill={cream} fontSize="21" fontWeight="800" textAnchor="middle" y="7">{i+1}</text>
  </g>)}
  {id===5&&[[1060,460],[740,620]].map(([x,y],i)=><g key={i} transform={place(x+29,y+12)}>
    <circle r="19" fill={ink} stroke={cream} strokeWidth="3"/>
    <text fill={cream} fontSize="23" fontWeight="800" textAnchor="middle" y="8">{(pack==='market'?2-i:pack==='cafe'?i+1:1)}</text>
  </g>)}
  <Moving track={lineIn} duration={speed*.9} initial={-3.5} still={still}>
   <g transform="scale(.78)"><Lieferwagen plain/></g>
  </Moving>
  {lines.map((route,i)=><Moving key={route} track={route} initial={served?0:i===0?-7:-4} duration={vehicleSpeed*(i===0?1.26:.85)} still={still}>
   <g transform="scale(.94)">{decision.vehicle==='bike'?<CargoBike/>:<Lieferwagen/>}
    {decision.vehicle==='express'&&<path d="M-63-26H-45M-56-20H-45M-70-14H-45" stroke="#bd3424" strokeWidth="3.2" strokeLinecap="round"/>}
   </g>
  </Moving>)}
  <StreetWeather kind={decision.event}/>
 </g>
}

const pinXY:Record<Point,[number,number]>={
 mill:[166,95],bakery:[430,267],depot:[790,76],cafe:[1020,214],market:[712,507]
}
export const pinLabels:Record<Point,string>={mill:'Mühle',bakery:'Backstube',depot:'Depot',cafe:'Café',market:'Markt'}
const targets=Object.keys(pinXY) as Point[]

type MapProps={
 decision:Decision; id:Id; day:number; still:boolean; served:boolean; locations:number; celebrate?:boolean; replay?:number;
 opened:Point|null; active:Point; onPoint:(point:Point|null)=>void; onPlan:(point:Point)=>void
}
export function Vienna({decision,id,day,still,served,locations,opened,active,onPoint,onPlan,celebrate,replay=0}:MapProps){
 const pin=opened?decision.pins[opened]:null
 const canChange=opened&&!served&&decision.fields.some(f=>f.point===opened)
 const label=useMemo(()=>{
  const t=decision.routes
  return 'Wiener Liefernetz mit Mühle, Backstube, Depot, Café und Markt. '+(id===5?
   t==='cafe'?'Tour zuerst ins Café.':t==='market'?'Tour zuerst zum Markt.':'Zwei parallele Touren.':
   t==='depots'?locations+' Lager versorgen das Netz.':'Von der Mühle über die Backstube zum Café und zum Markt.')
 },[decision.routes,id,locations])
 return <div className={'kc-scene'+(still?' kc-still':'')} aria-label="Interaktive Karte" role="group">
  <svg viewBox="0 0 1200 780" width="1200" height="780" className="kc-city" role="img" aria-label={label}>
   <City/>
   <Traces key={id+'-'+day+'-'+Number(served)+'-'+replay} decision={decision} id={id} still={still} served={served} locations={locations}/>
   {!still&&celebrate&&<Streamers key={'jubel'+id}/>}
  </svg>
  {targets.map(p=>{
   const [x,y]=pinXY[p]
   const prime=p===active,selected=p===opened
   const canRoute=!served&&id===5&&(p==='cafe'||p==='market')
   return <button type="button" key={p}
    data-station={p} className={'kc-pin'+(prime?' is-active':'')+(selected?' is-open':'')}
    style={{left:x/12+'%',top:'max(22px,'+y/7.8+'%)'} as CSSProperties}
    aria-label={canRoute?pinLabels[p]+' zuerst anfahren':pinLabels[p]+', '+decision.pins[p].value}
    aria-expanded={selected} aria-controls={selected?'kc-street-info':undefined}
    onClick={()=>onPoint(selected?null:p)}
   ><span>{pinLabels[p]}</span></button>
  })}
  {pin&&opened&&<div className="kc-bubble" role="region" id="kc-street-info" aria-label={pin.name}>
   <div><strong>{pin.name}</strong> · {pin.value}</div>
   <button type="button" className="kc-bubble-x" aria-label="Ortsinfo schließen" onClick={()=>onPoint(null)}><X size={17}/></button>
   <p>{pin.about}</p>
   {canChange&&<button type="button" className="kc-bubble-cta" onClick={()=>onPlan(opened)}>Zur Planung <ArrowRight size={15}/></button>}
  </div>}
 </div>
}
