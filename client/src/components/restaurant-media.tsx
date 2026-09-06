import { useEffect, useState } from "react";
import { Utensils } from "lucide-react";
import { googlePlacesService as places } from "@/lib/google-places";
import type { Restaurant } from "@/types/restaurant";

export function mapsLink(r: Restaurant) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${r.name} ${r.vicinity || r.formatted_address || ""}`)}&query_place_id=${encodeURIComponent(r.place_id)}`;
}
export function RestaurantPhoto({ restaurant }: { restaurant: Restaurant }) {
  const [failed, setFailed] = useState(false);
  const reference = restaurant.photos?.[0]?.photo_reference;
  useEffect(() => setFailed(false), [reference]);
  return reference && !failed ? <img src={places.getPhotoUrl(reference)} alt={restaurant.name} loading="lazy" onError={() => setFailed(true)}/> : <div className="photo-fallback"><Utensils size={32}/><span>Photo unavailable</span></div>;
}
