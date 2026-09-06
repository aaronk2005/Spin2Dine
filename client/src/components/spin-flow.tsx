import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Bookmark, Check, LoaderCircle, MapPin, RotateCw, Sparkles, Star, Volume2, VolumeX } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { DiscoveryWheel, cuisineEmoji } from "./discovery-wheel";
import { RestaurantPhoto } from "./restaurant-media";
import { PhotoCredits } from "./restaurant-detail";
import { googlePlacesService as places } from "@/lib/google-places";
import type { Restaurant, UserPreferences } from "@/types/restaurant";

const cuisines=Object.keys(cuisineEmoji);
type Stage="cuisine"|"loading"|"restaurant"|"result"|"empty"|"error";
export function SpinFlow({ preferences,onClose,onView,onSave,savedIds,savePending }: {
  preferences:UserPreferences; onClose:()=>void; onView:(restaurant:Restaurant)=>void;
  onSave:(restaurant:Restaurant)=>Promise<string|null>; savedIds:string[]; savePending:string[];
}) {
  const [stage,setStage]=useState<Stage>("cuisine");
  const [cuisine,setCuisine]=useState("");
  const [choices,setChoices]=useState(cuisines);
  const [busy,setBusy]=useState(false);
  const [sound,setSound]=useState(()=>{try{return localStorage.getItem("spin2dine:sound")==="on";}catch{return false;}});
  const [restaurants,setRestaurants]=useState<Restaurant[]>([]);
  const [omitId,setOmitId]=useState("");
  const [pick,setPick]=useState<Restaurant|null>(null);
  const [error,setError]=useState("");
  const [saveMessage,setSaveMessage]=useState("");
  const controller=useRef<AbortController>();
  const opener=useRef(document.activeElement as HTMLElement|null);
  const heading=useRef<HTMLHeadingElement>(null);
  const pool=restaurants.filter(r=>r.place_id!==omitId);
  useEffect(()=>()=>controller.current?.abort(),[]);
  useEffect(()=>{heading.current?.focus();setSaveMessage("");setBusy(false);},[stage]);
  async function findRestaurants(nextCuisine:string) {
    controller.current?.abort();
    const request=new AbortController();controller.current=request;
    setCuisine(nextCuisine);setStage("loading");setError("");setOmitId("");
    try {
      const coordinates=preferences.coordinates || await places.geocodeAddress(preferences.location,request.signal);
      if(!coordinates)throw new Error("We couldn't find this location. Try a city or full address.");
      const results=await places.searchRestaurants({...preferences,coordinates,cuisines:[nextCuisine],cuisineType:nextCuisine},request.signal);
      if(request.signal.aborted)return;
      setRestaurants(results);setStage(results.length ? "restaurant" : "empty");
    } catch(error) {
      if(!request.signal.aborted) {setError(error instanceof Error ? error.message : "Search is unavailable. Please try again.");setStage("error");}
    }
  }
  function newCuisine() {controller.current?.abort();setPick(null);setRestaurants([]);setOmitId("");setStage("cuisine");}
  function toggleSound() {const next=!sound;setSound(next);try{localStorage.setItem("spin2dine:sound",next?"on":"off");}catch{/* Optional preference. */}}
  const step=stage==="cuisine" ? 1 : stage==="result" ? 3 : 2;
  return <Dialog open onOpenChange={open=>{if(!open)onClose();}}>
    <DialogContent className="spin-flow-dialog" onCloseAutoFocus={event=>{event.preventDefault();opener.current?.focus();}}>
      <div className="spin-topline"><span><Sparkles size={14}/>THE DINNER SPIN</span><button className="spin-sound" onClick={toggleSound} aria-pressed={sound} aria-label={sound?"Turn sound off":"Turn sound on"}>{sound?<Volume2 size={17}/>:<VolumeX size={17}/>}<span>Sound {sound?"on":"off"}</span></button></div>
      <DialogTitle ref={heading} tabIndex={-1}>{stage==="result" ? "Your restaurant pick" : stage==="restaurant" ? "Now, find your spot." : "Good food. A little fate."}</DialogTitle>
      <DialogDescription><MapPin size={14}/>{preferences.location} · Within {preferences.radius} km</DialogDescription>
      <ol className="spin-steps" aria-label="Spin progress">{["Cuisine","Restaurant","Your pick"].map((name,index)=><li key={name} className={step===index+1 ? "current" : step>index+1 ? "complete" : ""} aria-current={step===index+1 ? "step" : undefined}><span>{step>index+1 ? <Check size={13}/> : index+1}</span>{name}</li>)}</ol>
      <div className="spin-scene" key={stage}>
        {stage==="cuisine" && <>
          <DiscoveryWheel items={choices.map(name=>({id:name,name}))} sound={sound} onBusyChange={setBusy} onSelect={id=>void findRestaurants(id)}/>
          <details className="spin-customize"><summary>Make it your wheel <span>{choices.length} cuisines</span></summary><p>Keep the cuisines you're in the mood for.</p><div className="spin-choice-chips">{cuisines.map(name=><button key={name} disabled={busy || (choices.length===1 && choices.includes(name))} aria-pressed={choices.includes(name)} onClick={()=>setChoices(current=>current.includes(name)?current.filter(item=>item!==name):cuisines.filter(item=>current.includes(item)||item===name))}><span aria-hidden="true">{cuisineEmoji[name]}</span>{name}{choices.includes(name)&&<Check size={13}/>}</button>)}</div><button className="text-button" disabled={busy || choices.length===cuisines.length} onClick={()=>setChoices(cuisines)}>Include all cuisines</button></details>
        </>}
        {stage==="loading" && <div className="spin-flow-status" role="status"><div className="cuisine-orbit" aria-hidden="true"><span>{cuisineEmoji[cuisine]}</span><LoaderCircle className="loading-icon" size={68}/></div><h3>{cuisine} it is!</h3><p>Finding your next favorite nearby…</p><button className="secondary-button" onClick={newCuisine}>Back to cuisines</button></div>}
        {(stage==="empty" || stage==="error") && <div className="spin-flow-status"><span className="spin-empty-emoji" aria-hidden="true">{stage==="empty"?cuisineEmoji[cuisine]:"🍽️"}</span><h3>{stage==="empty" ? `No ${cuisine.toLowerCase()} matches` : "Search couldn't finish"}</h3><p role={stage==="error" ? "alert" : "status"}>{stage==="empty" ? "A different craving? Spin another cuisine or adjust your filters." : error}</p>{stage==="error" && <button className="primary-button" onClick={()=>void findRestaurants(cuisine)}>Try again</button>}<button className="secondary-button" onClick={newCuisine}><RotateCw size={16}/>Spin another cuisine</button><button className="text-button" onClick={onClose}>Edit search</button></div>}
        {stage==="restaurant" && <><div className="spin-cuisine-heading"><div className="cuisine-winner"><span aria-hidden="true">{cuisineEmoji[cuisine]}</span><div><small>YOUR CUISINE</small><strong>{cuisine}</strong></div></div><button className="text-button" onClick={newCuisine}><ArrowLeft size={14}/>Change</button></div><DiscoveryWheel restaurantMode sound={sound} items={pool.map(restaurant=>({id:restaurant.place_id,name:restaurant.name}))} onSelect={id=>{const selected=pool.find(r=>r.place_id===id);if(selected){setPick(selected);setStage("result");}}}/>{omitId&&<p className="spin-again-note">Your last pick is sitting this spin out.</p>}<details className="spin-candidates"><summary>View {pool.length} matching restaurants</summary><ul>{pool.map(restaurant=><li key={restaurant.place_id}><span>{restaurant.name}</span>{restaurant.rating&&<span><Star size={12}/>{restaurant.rating.toFixed(1)}</span>}</li>)}</ul></details></>}
        {stage==="result" && pick && <div className="spin-pick">
          <div className="spin-confetti" aria-hidden="true">{Array.from({length:26},(_,i)=><i key={i} style={{"--x":`${(i*37)%100}%`,"--drift":`${(i%2?1:-1)*(25+i*3)}px`,"--delay":`${(i%7)*.065}s`,"--turn":`${180+i*41}deg`,background:["#db7152","#8da979","#e2bd58","#92b8ae","#baa2c5"][i%5]} as CSSProperties}/>)}</div>
          <div className="pick-celebration"><Sparkles size={15}/>Dinner, decided.</div>
          <div className="spin-pick-photo"><RestaurantPhoto restaurant={pick}/><span className="pick-cuisine-tag">{cuisineEmoji[cuisine]} {cuisine}</span></div>
          <PhotoCredits credits={pick.photos?.[0]?.html_attributions}/><h2>{pick.name}</h2><div className="spin-pick-meta">{pick.rating && <span className="rating"><Star size={13} fill="currentColor"/>{pick.rating.toFixed(1)}{pick.user_ratings_total!==undefined&&<small>({pick.user_ratings_total})</small>}</span>}<span>{places.formatPriceLevel(pick.price_level)}</span></div><p><MapPin size={14}/>{pick.vicinity || pick.formatted_address}</p><div className="spin-pick-actions"><button className="primary-button" onClick={()=>onView(pick)}>View restaurant<ArrowRight size={17}/></button><button className="secondary-button" aria-pressed={savedIds.includes(pick.place_id)} disabled={savePending.includes("__all__") || savePending.includes(pick.place_id)} onClick={async ()=>setSaveMessage(await onSave(pick) || "")}>{savedIds.includes(pick.place_id) ? <Check size={17}/> : <Bookmark size={17}/>} {savedIds.includes(pick.place_id) ? "Saved" : "Save"}</button></div>{saveMessage && <p className="detail-status" role="status">{saveMessage}</p>}<div className="pick-next-actions"><button className="text-button" onClick={()=>{setOmitId(restaurants.length>1?pick.place_id:"");setPick(null);setStage("restaurant");}}><RotateCw size={16}/>Spin restaurants again</button><button className="text-button" onClick={newCuisine}>Choose another cuisine</button></div>{restaurants.length===1&&<p className="spin-again-note">Just one match this time. Try another cuisine for more options.</p>}
        </div>}
      </div>
    </DialogContent>
  </Dialog>;
}
