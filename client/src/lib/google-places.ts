import type { Restaurant, UserPreferences } from "@/types/restaurant";

export async function requestJson(url: string, init: RequestInit = {}) {
  const timeout = AbortSignal.timeout(20000);
  let response: Response;
  try {
    response = await fetch(url, { ...init, signal: init.signal ? AbortSignal.any([init.signal, timeout]) : timeout });
  } catch (error) {
    if (timeout.aborted) throw new Error("This is taking longer than expected. Please try again.");
    if (init.signal?.aborted) throw error;
    throw new Error("Couldn't connect to restaurant search. Check your connection and try again.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error || data?.message || "Something went wrong. Please try again.");
  if (!data) throw new Error("The restaurant service returned an unexpected response.");
  return data;
}
export class GooglePlacesService {
  async geocodeAddress(address: string, signal?: AbortSignal): Promise<{ lat: number; lng: number } | null> {
    const data = await requestJson(`/api/geocode?address=${encodeURIComponent(address)}`, { signal });
    return data.results?.[0]?.geometry?.location ?? null;
  }
  async searchRestaurants(preferences: UserPreferences, signal?: AbortSignal): Promise<Restaurant[]> {
    if (!preferences.coordinates) throw new Error("Choose a location to find nearby restaurants.");
    const {lat, lng} = preferences.coordinates;
    const data = await requestJson("/api/places/search", {
      method: "POST", headers: { "Content-Type": "application/json" }, signal,
      body: JSON.stringify({ location: `${lat},${lng}`, radius: preferences.radius * 1000,
        cuisine: preferences.cuisineType || preferences.cuisines.join(" "),
        priceRanges: preferences.priceRanges, dietaryRestrictions: preferences.dietaryRestrictions,
        openNow: preferences.openNow ?? false }),
    });
    if (!Array.isArray(data.restaurants)) throw new Error("The restaurant service returned an unexpected response.");
    return data.restaurants;
  }
  async getRestaurantDetails(placeId: string, signal?: AbortSignal): Promise<Restaurant | null> {
    const data = await requestJson(`/api/places/details/${encodeURIComponent(placeId)}`, { signal });
    return data.result ? { ...data.result, place_id: placeId } : null;
  }
  getPhotoUrl(reference: string, width = 600) {
    return `/api/places/photo?photoReference=${encodeURIComponent(reference)}&maxWidth=${width}`;
  }
  formatPriceLevel(price?: number) { return price === undefined ? "Price unavailable" : price === 0 ? "Free" : "$".repeat(price); }
  formatRating(rating?: number, reviews?: number) { return rating ? `${rating.toFixed(1)} (${reviews ?? 0} reviews)` : "Not yet rated"; }
  calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number) {
    const rad = Math.PI / 180;
    const h = Math.sin((lat2-lat1)*rad/2)**2 + Math.cos(lat1*rad)*Math.cos(lat2*rad)*Math.sin((lng2-lng1)*rad/2)**2;
    return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(Math.max(0,1-h)));
  }
}
export const googlePlacesService = new GooglePlacesService();
