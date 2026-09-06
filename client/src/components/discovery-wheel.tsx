import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, RotateCw } from "lucide-react";
import { SpoonMark } from "./spoon-mark";

const colors = ["#f4bd9f", "#dbe7b6", "#f8dfa0", "#b9dcd3", "#e3cbea", "#f2d1b5"];
export const cuisineEmoji: Record<string,string> = {Italian:"🍝",Japanese:"🍣",Mexican:"🌮",Indian:"🍛",Thai:"🍜",Chinese:"🥟",Korean:"🍲",Mediterranean:"🫒",American:"🍔",Vietnamese:"🥢",French:"🥐",Spanish:"🥘"};
export function winnerRotation(index: number, count: number, current: number) {
  const offset = 360 - (index + .5) * (360 / count);
  return Math.ceil(current / 360) * 360 + 360 * 4 + offset;
}
export function pointerIndex(rotation:number,count:number) {
  return Math.floor((((-rotation % 360) + 360) % 360) / (360/count)) % count;
}
type Item={id:string;name:string};
export function DiscoveryWheel({ items, disabled, onSelect, restaurantMode=false, onStart, sound=false, onBusyChange }: {
  items:Item[];disabled?:boolean;onSelect:(id:string)=>void;restaurantMode?:boolean;
  onStart?:()=>void;sound?:boolean;onBusyChange?:(busy:boolean)=>void;
}) {
  const [rotation,setRotation]=useState(0);
  const [phase,setPhase]=useState<"idle"|"spinning"|"landed">("idle");
  const [active,setActive]=useState(0);
  const [winner,setWinner]=useState<Item|null>(null);
  const frame=useRef(0), timer=useRef<ReturnType<typeof setTimeout>>();
  const locked=useRef(false), angle=useRef(0);
  const audio=useRef<AudioContext|null>(null);
  const audible=useRef(sound);audible.current=sound;
  const busyCallback=useRef(onBusyChange);busyCallback.current=onBusyChange;
  const signature=items.map(item=>item.id).join("|");
  useEffect(()=>{
    cancelAnimationFrame(frame.current);clearTimeout(timer.current);locked.current=false;angle.current=0;
    setRotation(0);setPhase("idle");setWinner(null);setActive(0);busyCallback.current?.(false);
    return ()=>{cancelAnimationFrame(frame.current);clearTimeout(timer.current);};
  },[signature,disabled]);
  useEffect(()=>()=>{void audio.current?.close().catch(()=>{});},[]);
  function tone(frequency:number,duration=.035,delay=0) {
    const context=audio.current;
    if(!audible.current || !context || context.state!=="running")return;
    const oscillator=context.createOscillator(),gain=context.createGain(),at=context.currentTime+delay;
    oscillator.type="sine";oscillator.frequency.value=frequency;
    gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(.045,at+.005);
    gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    oscillator.connect(gain);gain.connect(context.destination);oscillator.start(at);oscillator.stop(at+duration+.01);
    oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
  }
  function spin() {
    if(disabled || locked.current || !items.length)return;
    locked.current=true;setPhase("spinning");setWinner(null);busyCallback.current?.(true);
    if(sound) {try {audio.current ||= new AudioContext();void audio.current.resume().catch(()=>{});} catch {/* Audio is optional. */}}
    const index=Math.floor(Math.random()*items.length),selected=items[index],from=angle.current;
    const to=winnerRotation(index,items.length,from),started=performance.now();
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches,duration=reduced?50:4200;
    let lastIndex=-1,lastTick=0;
    function animate(now:number) {
      const progress=Math.min(1,(now-started)/duration);
      const next=reduced ? to : from+(to-from)*(1-Math.pow(1-progress,4));
      angle.current=next;setRotation(next);
      const pointed=pointerIndex(next,items.length);
      if(pointed!==lastIndex) {setActive(pointed);lastIndex=pointed;if(!reduced && now-lastTick>45){tone(650,.025);lastTick=now;}}
      if(progress<1) {frame.current=requestAnimationFrame(animate);return;}
      setActive(index);setWinner(selected);setPhase("landed");
      tone(523,.13);tone(659,.16,.10);tone(784,.22,.20);
      timer.current=setTimeout(()=>{locked.current=false;busyCallback.current?.(false);onSelect(selected.id);},reduced?0:850);
    }
    frame.current=requestAnimationFrame(animate);
  }
  const busy=phase!=="idle",step=360/Math.max(1,items.length);
  function point(degrees:number,radius:number) {const radians=degrees*Math.PI/180;return {x:160+Math.sin(radians)*radius,y:160-Math.cos(radians)*radius};}
  return <aside className={`spin-panel wheel-${phase} ${onStart ? "wheel-preview" : "wheel-interactive"}`}>
    <div className="spin-heading"><RotateCw size={18}/><h2>Let the wheel decide</h2></div>
    <p>{restaurantMode ? "Your next favorite is one spin away." : "A little surprise for your next meal."}</p>
    <div className="wheel-wrap">
      <div className="wheel-pointer" aria-hidden="true"/>
      <div className="discovery-wheel" style={{transform:`rotate(${rotation}deg)`}}>
        <svg viewBox="0 0 320 320" aria-hidden="true">
          {items.map((item,i)=>{
            const start=point(i*step,158),end=point((i+1)*step,158),label=point((i+.5)*step,100);
            return <g key={item.id}>
              {items.length===1 ? <circle cx="160" cy="160" r="158" fill={colors[0]}/> : <path d={`M160 160 L${start.x} ${start.y} A158 158 0 ${step>180?1:0} 1 ${end.x} ${end.y} Z`} fill={colors[i%colors.length]} stroke="#fffaf0" strokeWidth="2"/>}
              <text x={label.x} y={label.y} transform={`rotate(${(i+.5)*step-90} ${label.x} ${label.y})`} textAnchor="middle" dominantBaseline="middle" fill="#283d33" fontSize={items.length>15?10:12} fontWeight="650">{item.name.length>15?item.name.slice(0,14)+"…":item.name}</text>
            </g>;
          })}
        </svg>
      </div>
      <button type="button" className="wheel-hub" onClick={onStart || spin} disabled={disabled || busy || !items.length} aria-label={onStart ? "Open the spin experience" : "Spin from the wheel center"}><SpoonMark size={30}/>{!onStart && <span>SPIN</span>}</button>
    </div>
    {!onStart && <div className={`wheel-live-pick ${winner?"is-winner":""}`} aria-hidden="true"><span>{cuisineEmoji[(winner || items[active])?.name] || (restaurantMode?"🍽️":"✨")}</span><strong>{winner?.name || (busy?items[active]?.name:restaurantMode?"Where will you land?":"What are you craving?")}</strong></div>}
    <button className="spin-button" onClick={onStart || spin} disabled={disabled || busy || !items.length}>
      {phase==="landed" ? "Found your match!" : busy ? "Spinning…" : onStart ? "Start spinning" : restaurantMode ? "Spin restaurants" : "Spin cuisines"}<ArrowUpRight size={18}/>
    </button>
    <div className="spin-caption" aria-live="polite">{winner ? `${winner.name} selected` : busy ? "Round and round…" : `${items.length} ${restaurantMode?"restaurants":"cuisines"}${onStart?"":" · Tap the wheel or the button"}`}</div>
  </aside>;
}
