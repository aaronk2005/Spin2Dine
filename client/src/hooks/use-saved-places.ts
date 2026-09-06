import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { supabase } from "@/lib/supabase";
import type { Restaurant } from "@/types/restaurant";

function guestSaved(): Restaurant[] {
  try {
    const value = JSON.parse(localStorage.getItem("spin2dine:saved") || "[]");
    return Array.isArray(value) ? value.filter(item=>item && typeof item.place_id === "string" && typeof item.name === "string") : [];
  } catch { return []; }
}
function snapshot(restaurant: Restaurant) {
  const {place_id,name,vicinity,formatted_address,geometry,rating,user_ratings_total,price_level} = restaurant;
  return {place_id,name,vicinity,formatted_address,geometry,rating,user_ratings_total,price_level,photos:restaurant.photos?.slice(0,1)};
}
export function useSavedPlaces() {
  const {session, loading:authLoading} = useAuth();
  const owner = session?.user.id ?? null;
  const activeOwner = useRef(owner); activeOwner.current=owner;
  const [state,setState] = useState<{owner:string|null;places:Restaurant[]}>({owner:null,places:guestSaved()});
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");
  const [retry,setRetry] = useState(0);
  const [guestCount,setGuestCount] = useState(guestSaved().length);
  const [pendingIds,setPendingIds] = useState<string[]>([]);
  const locks=useRef(new Set<string>());
  const [importing,setImporting] = useState(false);
  useEffect(()=>{
    let live=true;
    const controller=new AbortController();
    setError(""); locks.current.clear();setPendingIds([]);setImporting(false);
    if (!owner || !supabase) {setState({owner:null,places:guestSaved()});setLoading(false);return;}
    setLoading(true);
    const client=supabase;
    async function load() {
      try {
        const places:Restaurant[]=[];
        for(let offset=0;live;offset+=100) {
          const {data,error}=await client.from("saved_places").select("restaurant,saved_at").eq("user_id",owner!).order("saved_at",{ascending:false}).order("place_id").range(offset,offset+99).abortSignal(controller.signal);
          if(error)throw error;
          places.push(...(data || []).map(row=>row.restaurant as Restaurant));
          if(!data || data.length<100)break;
        }
        if(live && activeOwner.current===owner)setState({owner,places});
      } catch {
        if(live && activeOwner.current===owner) {setState({owner,places:[]});setError("Your saved places couldn't load. Check your connection and retry.");}
      } finally {if(live && activeOwner.current===owner)setLoading(false);}
    }
    void load();
    return ()=>{live=false;controller.abort();};
  },[owner,retry]);
  const ready = !authLoading && !loading && state.owner===owner && !error;
  async function toggle(restaurant:Restaurant):Promise<string|null> {
    if (!ready || locks.current.has(restaurant.place_id)) return null;
    const operationOwner=owner;
    const exists=state.places.some(item=>item.place_id===restaurant.place_id);
    locks.current.add(restaurant.place_id);setPendingIds(Array.from(locks.current));
    try {
      if (owner && supabase) {
        const result=exists
          ? await supabase.from("saved_places").delete().eq("user_id",owner).eq("place_id",restaurant.place_id)
          : await supabase.from("saved_places").upsert({user_id:owner,place_id:restaurant.place_id,restaurant:snapshot(restaurant)},{onConflict:"user_id,place_id"});
        if (result.error) throw new Error("Couldn't update your saved places. Please try again.");
      }
      if (activeOwner.current!==operationOwner) return null;
      const base=owner ? state.places : guestSaved();
      const next=exists ? base.filter(item=>item.place_id!==restaurant.place_id) : [restaurant,...base.filter(item=>item.place_id!==restaurant.place_id)];
      // Functional updates preserve other saves that finished while this request was pending.
      setState(current=>current.owner===operationOwner ? {owner:operationOwner,places:exists ? current.places.filter(item=>item.place_id!==restaurant.place_id) : [restaurant,...current.places.filter(item=>item.place_id!==restaurant.place_id)]} : current);
      if (!owner) {
        try {localStorage.setItem("spin2dine:saved",JSON.stringify(next));setGuestCount(next.length);}
        catch {return "Browser storage is unavailable. This save will last until you close the page.";}
      }
      return exists ? `${restaurant.name} removed from saved places.` : `${restaurant.name} saved.`;
    } finally {
      if(activeOwner.current===operationOwner) {locks.current.delete(restaurant.place_id);setPendingIds(Array.from(locks.current));}
    }
  }
  async function importGuest() {
    if (!owner || !supabase || importing || !ready) return;
    const currentOwner=owner;
    setImporting(true);
    try {
      const guests=guestSaved();
      if(guests.length) {
        const {error}=await supabase.from("saved_places").upsert(guests.map(restaurant=>({user_id:owner,place_id:restaurant.place_id,restaurant:snapshot(restaurant)})),{onConflict:"user_id,place_id",ignoreDuplicates:true});
        if(error)throw error;
      }
      if(activeOwner.current===currentOwner) {setGuestCount(0);setRetry(current=>current+1);}
    } catch {if(activeOwner.current===currentOwner)setError("Couldn't import device saves. Try again when connected.");}
    finally {if(activeOwner.current===currentOwner)setImporting(false);}
  }
  return {saved:state.owner===owner ? state.places : [],loading:authLoading || loading || state.owner!==owner,error,pendingIds,ready,guestCount,importing,toggle,importGuest,reload:()=>setRetry(current=>current+1)};
}
