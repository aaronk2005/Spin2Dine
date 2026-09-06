import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Bookmark, Check, Clock3, Globe, MapPin, Navigation, Phone, Share2, Star } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { googlePlacesService as places } from "@/lib/google-places";
import { mapsLink, RestaurantPhoto } from "@/components/restaurant-media";
import type { Restaurant } from "@/types/restaurant";

export function safeWebUrl(value?: string) {
  if (!value) return undefined;
  try { const url = new URL(value); return ["https:", "http:"].includes(url.protocol) ? url.href : undefined; } catch { return undefined; }
}
export function PhotoCredits({ credits }: { credits?: string[] }) {
  if (!credits?.length) return null;
  return <div className="photo-credits">Photo: {credits.map((credit, index) => {
    const decoder=document.createElement("textarea");
    decoder.innerHTML=credit.replace(/<[^>]*>/g, "");
    const text = decoder.value;
    const href = safeWebUrl(credit.match(/href=["']([^"']+)/)?.[1]);
    return <span key={index}>{index > 0 && ", "}{href ? <a href={href} target="_blank" rel="noreferrer">{text}</a> : text}</span>;
  })}</div>;
}

export function RestaurantDetail({ restaurant, saved, onSave, onClose, saveDisabled, returnFocus }: {
  restaurant: Restaurant; saved: boolean; onSave: (restaurant: Restaurant) => Promise<string|null>; onClose: () => void; saveDisabled?: boolean; returnFocus?:HTMLElement|null;
}) {
  const [details, setDetails] = useState(restaurant);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [shareMessage, setShareMessage] = useState("");
  const [saveMessage,setSaveMessage]=useState("");
  const [manualLink, setManualLink] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const opener = useRef(returnFocus || document.activeElement as HTMLElement | null);
  useEffect(() => {
    const controller = new AbortController();
    setDetails(restaurant); setLoading(true); setError("");
    places.getRestaurantDetails(restaurant.place_id, controller.signal).then(data => {
      if (!controller.signal.aborted) {
        if (!data) throw new Error("Details are unavailable for this place.");
        setDetails({...restaurant, ...data});
      }
    }).catch(error => {
      if (!controller.signal.aborted) setError(error instanceof Error ? error.message : "Details are unavailable right now.");
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [restaurant.place_id, attempt]);
  async function share() {
    const url = mapsLink(details);
    try {
      if (navigator.share) await navigator.share({ title: details.name, text: `Let's try ${details.name}.`, url });
      else { await navigator.clipboard.writeText(url); setShareMessage("Restaurant link copied."); }
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError")) {setShareMessage("Copy this restaurant link to share it."); setManualLink(true);}
    }
  }
  const website = safeWebUrl(details.website);
  const destination = new URL("https://www.google.com/maps/dir/");
  destination.search = new URLSearchParams({ api:"1", destination:`${details.name} ${details.formatted_address || details.vicinity || ""}`, destination_place_id: details.place_id }).toString();
  const phone = details.formatted_phone_number?.replace(/[^+\d]/g, "");
  return <Dialog open onOpenChange={open => {if (!open) onClose();}}>
    <DialogContent className="restaurant-dialog" onCloseAutoFocus={event => {event.preventDefault(); opener.current?.focus();}}>
      <div className="detail-photo"><RestaurantPhoto restaurant={details}/></div>
      <div className="detail-body">
        <DialogTitle className="detail-title">{details.name}</DialogTitle>
        <DialogDescription className="detail-address"><MapPin size={16}/>{details.formatted_address || details.vicinity || "Address unavailable"}</DialogDescription>
        <div className="detail-meta">{details.rating !== undefined ? <span className="rating"><Star size={14} fill="currentColor"/>{details.rating.toFixed(1)}<span> · {details.user_ratings_total?.toLocaleString() ?? "No"} reviews</span></span> : <span>No rating yet</span>}<span>{places.formatPriceLevel(details.price_level)}</span></div>
        <div className="detail-actions"><a className="primary-button" href={destination.href} target="_blank" rel="noreferrer"><Navigation size={17}/>Directions<ArrowUpRight size={16}/></a><button className="secondary-button" aria-pressed={saved} disabled={saveDisabled} onClick={async () => setSaveMessage(await onSave(details) || "")}>{saved ? <Check size={17}/> : <Bookmark size={17}/>} {saved ? "Saved" : "Save place"}</button><button className="secondary-button" onClick={share}><Share2 size={17}/>Share</button></div>
        {saveMessage && <p className="detail-status" role="status">{saveMessage}</p>}
        {shareMessage && <p className="detail-status" role="status">{shareMessage}</p>}
        {manualLink && <input className="share-link-input" readOnly aria-label="Restaurant link" value={mapsLink(details)} onFocus={event => event.target.select()}/>}
        {loading && <p className="detail-status" role="status">Getting the latest hours and details…</p>}
        {error && <div className="detail-error" role="alert"><p>{error}</p><button className="text-button" onClick={() => setAttempt(current => current + 1)}>Retry details<ArrowUpRight size={14}/></button></div>}
        {!loading && !error && <div className="detail-info"><section><h3><Clock3 size={16}/>Hours</h3>{details.opening_hours?.weekday_text?.length ? <ul className="hours-list">{details.opening_hours.weekday_text.map(day => <li key={day}>{day}</li>)}</ul> : <p>Hours aren’t listed. Check with the restaurant before you go.</p>}</section><section><h3>Contact</h3>{website && <a href={website} target="_blank" rel="noreferrer"><Globe size={16}/>Restaurant website<ArrowUpRight size={14}/></a>}{phone && <a href={`tel:${phone}`}><Phone size={16}/>{details.formatted_phone_number}</a>}<a href={mapsLink(details)} target="_blank" rel="noreferrer"><MapPin size={16}/>View on Google Maps<ArrowUpRight size={14}/></a><p>Confirm dietary requirements directly with the restaurant.</p></section></div>}
        {!loading && !error && !!details.reviews?.length && <section className="detail-reviews"><h3>Google reviews</h3>{details.reviews.slice(0,3).map((review,index) => <article key={`${review.author_name}-${index}`}><div><strong>{review.author_name}</strong><span><Star size={12} fill="currentColor"/>{review.rating}/5</span></div><p>{review.text}</p><time dateTime={new Date(review.time * 1000).toISOString()}>{new Date(review.time * 1000).toLocaleDateString(undefined,{month:"short",year:"numeric"})}</time></article>)}</section>}
        <PhotoCredits credits={details.photos?.[0]?.html_attributions}/>
        <p className="google-credit">Restaurant information and reviews from <a href={mapsLink(details)} target="_blank" rel="noreferrer">Google Maps</a></p>
      </div>
    </DialogContent>
  </Dialog>;
}
