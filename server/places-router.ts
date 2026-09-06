import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";

export class PlacesError extends Error {
  constructor(message: string, public status = 502) { super(message); }
}

const coordinates = z.string().refine(value => {
  const parts = value.split(",").map(Number);
  return parts.length === 2 && value.split(",").every(part => part.trim()) &&
    parts.every(Number.isFinite) && Math.abs(parts[0]) <= 90 && Math.abs(parts[1]) <= 180;
}, "Enter valid location coordinates.");

export const searchSchema = z.object({
  location: coordinates,
  radius: z.coerce.number().int().min(100).max(50000).default(5000),
  cuisine: z.string().trim().max(80).default(""),
  priceRanges: z.array(z.number().int().min(0).max(4)).max(5).default([]),
  priceLevel: z.number().int().min(0).max(4).optional(),
  dietaryRestrictions: z.array(z.enum(["vegetarian", "vegan", "gluten-free", "halal"])).max(4).default([]),
  openNow: z.boolean().default(false),
});

export function distanceKm(a: {lat: number; lng: number}, b: {lat: number; lng: number}) {
  const rad = Math.PI / 180;
  const h = Math.sin((b.lat - a.lat) * rad / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lng - a.lng) * rad / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(Math.max(0, 1 - h)));
}

function key() {
  const value = process.env.GOOGLE_PLACES_API_KEY || process.env.VITE_GOOGLE_PLACES_API_KEY;
  if (!value) throw new PlacesError("Restaurant search is unavailable until the Google Places service is configured.", 503);
  return value;
}

async function google(endpoint: string, params: Record<string, string>, signal?: AbortSignal) {
  const url = new URL(`https://maps.googleapis.com/maps/api/${endpoint}/json`);
  url.search = new URLSearchParams({ ...params, key: key() }).toString();
  let response: globalThis.Response;
  try { response = await fetch(url, { signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(12000)]) : AbortSignal.timeout(12000) }); }
  catch { throw new PlacesError("The restaurant service took too long to respond. Please try again.", 504); }
  if (!response.ok) throw new PlacesError("The restaurant service is temporarily unavailable. Please try again.");
  const data = await response.json();
  if (!["OK", "ZERO_RESULTS"].includes(data.status)) {
    if (data.status === "REQUEST_DENIED") throw new PlacesError("Google Places could not authorize this search. Check the API key, enabled APIs, and billing in Google Cloud.", 503);
    if (data.status === "OVER_QUERY_LIMIT") throw new PlacesError("Restaurant search has reached its service limit. Please try again later.", 503);
    if (data.status === "NOT_FOUND") throw new PlacesError("This place is no longer available.", 404);
    throw new PlacesError("The restaurant service could not complete this request. Please try again.");
  }
  return data;
}

export async function searchPlaces(input: unknown) {
  const options = searchSchema.parse(input);
  const deadline = AbortSignal.timeout(16000);
  const prices = options.priceRanges.length ? options.priceRanges : options.priceLevel !== undefined ? [options.priceLevel] : [];
  const params: Record<string, string> = {
    location: options.location, radius: String(options.radius), type: "restaurant",
  };
  const keyword = [options.cuisine, ...options.dietaryRestrictions].filter(Boolean).join(" ");
  if (keyword) params.keyword = keyword;
  // Do not delegate price filtering to Nearby Search: it can omit places whose
  // price is available only in Details. Apply the exact budget below instead.
  if (options.openNow) params.opennow = "true";
  const data = await google("place/nearbysearch", params, deadline);
  const [lat, lng] = options.location.split(",").map(Number);
  const seen = new Set<string>();
  const candidates = (data.results || []).filter((place: any) => {
    if (!place.place_id || seen.has(place.place_id) || place.business_status === "CLOSED_PERMANENTLY" || place.business_status === "CLOSED_TEMPORARILY") return false;
    seen.add(place.place_id);
    if (!place.geometry?.location || distanceKm({lat, lng}, place.geometry.location) > options.radius / 1000) return false;
    if (options.openNow && place.opening_hours?.open_now !== true) return false;
    return true;
  });
  // Nearby search can omit price_level even when Place Details has it.
  // Resolve only missing prices when a budget was requested, with bounded concurrency.
  if (prices.length) {
    const missing = candidates.filter((place: any) => place.price_level == null);
    let cursor = 0;
    await Promise.all(Array.from({ length: Math.min(4, missing.length) }, async () => {
      while (cursor < missing.length) {
        const place = missing[cursor++];
        if (deadline.aborted) throw new PlacesError("Checking restaurant prices took too long. Please try again.", 504);
        const detail = await google("place/details", { place_id: place.place_id, fields: "price_level" }, deadline);
        if (typeof detail.result?.price_level === "number") place.price_level = detail.result.price_level;
      }
    }));
  }
  const restaurants = candidates.filter((place: any) => !prices.length || prices.includes(place.price_level));
  return { status: restaurants.length ? "OK" : "ZERO_RESULTS", restaurants, total: restaurants.length, html_attributions: data.html_attributions || [] };
}

export function placesRouter() {
  const router = Router();
  const route = (fn: (req: Request, res: Response) => Promise<unknown>) =>
    (req: Request, res: Response, next: NextFunction) => { Promise.resolve(fn(req, res)).catch(next); };
  router.post("/places/search", route(async (req, res) => res.json(await searchPlaces(req.body))));
  router.get("/places/search", route(async (req, res) => res.json(await searchPlaces({ ...req.query, cuisine: req.query.keyword || "" }))));
  router.get("/geocode", route(async (req, res) => {
    const address = z.string().trim().min(2).max(300).parse(req.query.address);
    res.json(await google("geocode", { address }));
  }));
  router.get("/places/autocomplete", route(async (req, res) => {
    const input = z.string().trim().min(2).max(200).parse(req.query.input);
    res.json(await google("place/autocomplete", { input, types: "geocode" }));
  }));
  const details = route(async (req, res) => {
    const place_id = z.string().min(1).max(500).parse(req.params.placeId || req.query.placeid);
    res.json(await google("place/details", { place_id, fields: "place_id,name,geometry,rating,user_ratings_total,formatted_phone_number,formatted_address,opening_hours,price_level,photos,reviews,website,url,types" }));
  });
  router.get("/places/details", details);
  router.get("/places/details/:placeId", details);
  router.get("/places/photo", route(async (req, res) => {
    const reference = z.string().min(1).max(2000).parse(req.query.photoReference);
    const width = z.coerce.number().int().min(1).max(1600).default(600).parse(req.query.maxWidth);
    const url = new URL("https://maps.googleapis.com/maps/api/place/photo");
    url.search = new URLSearchParams({ photo_reference: reference, maxwidth: String(width), key: key() }).toString();
    // Stream the image through the server; never redirect the browser to a URL containing the API key.
    const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
    const contentType = response.headers.get("content-type") || "";
    if (!response.ok || !contentType.startsWith("image/")) throw new PlacesError("This photo is unavailable.", 404);
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "private, max-age=300");
    res.send(Buffer.from(await response.arrayBuffer()));
  }));
  router.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof z.ZodError) { res.status(400).json({ error: error.issues[0]?.message || "Invalid request." }); return; }
    res.status(error instanceof PlacesError ? error.status : 502).json({ error: error instanceof PlacesError ? error.message : "The restaurant service is unavailable. Please try again." });
  });
  return router;
}
