import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { placesRouter, searchPlaces, searchSchema, distanceKm } from "../server/places-router";
import { winnerRotation, pointerIndex } from "../client/src/components/discovery-wheel";
import type { Server } from "node:http";
import { createServer } from "node:http";
import vercelHandler from "../api/index";
import { GooglePlacesService } from "../client/src/lib/google-places";

const realFetch = globalThis.fetch;
const originalKey = process.env.GOOGLE_PLACES_API_KEY;
const originalFallback = process.env.VITE_GOOGLE_PLACES_API_KEY;
let server: Server;
let base: string;
let upstreamCalls: URL[] = [];
let payload: any;
let imageMode = false;
let detailPrice: number | undefined;
before(async () => {
  process.env.GOOGLE_PLACES_API_KEY = "test-server-secret";
  const app = express(); app.use(express.json()); app.use("/api", placesRouter());
  server = await new Promise<Server>(resolve => { const instance = app.listen(0, "127.0.0.1", () => resolve(instance)); });
  base = `http://127.0.0.1:${(server.address() as any).port}`;
  globalThis.fetch = (async (input: any, init: any) => {
    const url = new URL(String(input));
    if (url.hostname === "127.0.0.1") return realFetch(input, init);
    upstreamCalls.push(url);
    if (url.pathname.includes("/place/details/") && url.searchParams.get("fields") === "price_level") return Response.json({status:"OK",result:{price_level:detailPrice}});
    return imageMode ? new Response(new Uint8Array([137,80,78,71]), {headers:{"Content-Type":"image/png"}}) : Response.json(payload);
  }) as typeof fetch;
});
after(async () => {
  globalThis.fetch = realFetch;
  if (originalKey === undefined) delete process.env.GOOGLE_PLACES_API_KEY; else process.env.GOOGLE_PLACES_API_KEY = originalKey;
  if (originalFallback === undefined) delete process.env.VITE_GOOGLE_PLACES_API_KEY; else process.env.VITE_GOOGLE_PLACES_API_KEY = originalFallback;
  await new Promise<void>((resolve,reject) => server.close(error => error ? reject(error) : resolve()));
});
const place = (id: string, price = 2, lat = 43.65, open = true) => ({place_id:id, name:id, price_level:price, geometry:{location:{lat,lng:-79.38}}, opening_hours:{open_now:open}, business_status:"OPERATIONAL"});
const input = {location:"43.65,-79.38",radius:5000,cuisine:"Italian",priceRanges:[1,3]};

test("rejects invalid coordinates, prices, distance and dietary values before calling Google", () => {
  for (const value of [{location:"91,0"},{location:","},{location:"NaN,0"},{...input,radius:50001},{...input,radius:0},{...input,priceRanges:[6]},{...input,dietaryRestrictions:["invented"]}]) assert.equal(searchSchema.safeParse(value).success,false);
  assert.equal(searchSchema.safeParse({location:"0,0"}).success,true);
});
test("honors every selected price and radius, excludes duplicates and closed businesses", async () => {
  upstreamCalls = [];
  payload = {status:"OK",results:[place("budget",1),place("middle",2),place("upscale",3),place("outside",1,44),place("budget",1),{...place("closed",1),business_status:"CLOSED_PERMANENTLY"},{...place("unknown"),price_level:undefined}]};
  const result = await searchPlaces(input);
  assert.deepEqual(result.restaurants.map((r:any) => r.place_id),["budget","upscale"]);
  assert.equal(upstreamCalls.length,2);
  assert.equal(upstreamCalls[0].searchParams.has("minprice"),false);
  assert.equal(upstreamCalls[0].searchParams.has("maxprice"),false);
  assert.equal(upstreamCalls[0].searchParams.get("radius"),"5000");
  assert.equal(upstreamCalls[0].searchParams.get("keyword"),"Italian");
});
test("empty results never trigger a broader or unfiltered request",async () => {
  upstreamCalls=[];payload={status:"ZERO_RESULTS",results:[]};
  const result=await searchPlaces(input);
  assert.equal(result.status,"ZERO_RESULTS");assert.equal(upstreamCalls.length,1);
});
test("missing search prices are resolved from details before applying the budget",async () => {
  upstreamCalls=[];detailPrice=2;
  payload={status:"OK",results:[{...place("price-in-details"),price_level:undefined}]};
  try {
    const result=await searchPlaces({...input,priceRanges:[1,2]});
    assert.equal(result.restaurants.length,1);assert.equal(result.restaurants[0].price_level,2);
    assert.equal(upstreamCalls.length,2);
    assert.equal(upstreamCalls[1].searchParams.get("fields"),"price_level");
  } finally {detailPrice=undefined;}
});
test("no price selection allows unknown prices and cuisine is optional",async () => {
  upstreamCalls=[];payload={status:"OK",results:[{...place("unknown"),price_level:undefined}]};
  const result=await searchPlaces({location:input.location});
  assert.equal(result.restaurants.length,1);
  assert.equal(upstreamCalls[0].searchParams.has("minprice"),false);
  assert.equal(upstreamCalls[0].searchParams.has("keyword"),false);
});
test("open-now requests and dietary terms are forwarded without inventing dietary guarantees",async () => {
  upstreamCalls=[];payload={status:"OK",results:[place("open",1),place("closed",1,43.65,false),{...place("unknown",1),opening_hours:undefined}]};
  const result=await searchPlaces({...input,openNow:true,dietaryRestrictions:["vegan"]});
  assert.deepEqual(result.restaurants.map((r:any)=>r.place_id),["open"]);
  assert.equal(upstreamCalls[0].searchParams.get("opennow"),"true");
  assert.equal(upstreamCalls[0].searchParams.get("keyword"),"Italian vegan");
});
test("provider authorization and quota failures remain actionable errors",async () => {
  for(const status of ["REQUEST_DENIED","OVER_QUERY_LIMIT"]) {
    payload={status}; await assert.rejects(searchPlaces(input), (error:any) => error.status===503);
  }
});
test("HTTP route returns 400 for invalid requests", async () => {
  const response=await fetch(`${base}/api/places/search`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({location:"bad"})});
  assert.equal(response.status,400);
});
test("details query and path forms both work and return needed fields",async () => {
  upstreamCalls=[];payload={status:"OK",result:place("test")};
  for(const path of ["/api/places/details?placeid=test","/api/places/details/test"]) assert.equal((await fetch(base+path)).status,200);
  assert.equal(upstreamCalls.length,2);
  for(const call of upstreamCalls){ assert.equal(call.searchParams.get("place_id"),"test");assert.match(call.searchParams.get("fields")!,/opening_hours/);assert.match(call.searchParams.get("fields")!,/geometry/); }
});
test("photos return image bytes without revealing API keys in a redirect",async () => {
  imageMode=true;
  try { const response=await fetch(`${base}/api/places/photo?photoReference=example&maxWidth=600`,{redirect:"manual"});
    assert.equal(response.status,200);assert.equal(response.headers.get("location"),null);assert.equal(response.headers.get("content-type"),"image/png");assert.equal((await response.arrayBuffer()).byteLength,4);
  } finally {imageMode=false;}
});
test("missing configuration yields 503, not an empty list",async () => {
  delete process.env.GOOGLE_PLACES_API_KEY;delete process.env.VITE_GOOGLE_PLACES_API_KEY;
  try { const response=await fetch(`${base}/api/places/search`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(input)});assert.equal(response.status,503);assert.match((await response.json()).error,/configured/); }
  finally {process.env.GOOGLE_PLACES_API_KEY="test-server-secret";}
});
test("distance handles same point and coordinates across the date line",()=>{
  assert.equal(distanceKm({lat:0,lng:0},{lat:0,lng:0}),0);
  assert.ok(distanceKm({lat:0,lng:179.99},{lat:0,lng:-179.99})<3);
});
test("wheel pointer lands on the selected segment across repeated spins",()=>{
  for(const count of [1,3,12,20]) for(let index=0;index<count;index++) {
    const rotation=winnerRotation(index,count,2741);
    assert.ok(rotation>2741+1080);
    const pointer=((360-(rotation%360))%360);
    assert.equal(Math.floor(pointer/(360/count)),index);
    assert.equal(pointerIndex(rotation,count),index);
  }
});

test("Vercel uses the same validated search and details routes", async () => {
  const deployed = createServer((req,res) => {void vercelHandler(req as any,res as any);});
  await new Promise<void>(resolve => deployed.listen(0,"127.0.0.1",resolve));
  const url=`http://127.0.0.1:${(deployed.address() as any).port}`;
  try {
    payload={status:"OK",results:[place("budget",1),place("excluded",2),place("upscale",3)]};
    const response=await fetch(`${url}/api/places/search`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(input)});
    assert.equal(response.status,200);assert.deepEqual((await response.json()).restaurants.map((r:any)=>r.place_id),["budget","upscale"]);
    payload={status:"OK",result:place("budget",1)};
    assert.equal((await fetch(`${url}/api/places/details/budget`)).status,200);
    assert.equal((await fetch(`${url}/api/missing`)).status,404);
  } finally {await new Promise<void>(resolve=>deployed.close(()=>resolve()));}
});

test("browser service forwards the full filter selection and maps kilometres to metres", async () => {
  const prior=globalThis.fetch;
  let sent:any;
  globalThis.fetch=(async (_url:any,init:any)=>{sent=JSON.parse(init.body);return Response.json({restaurants:[place("one",1)]});}) as typeof fetch;
  try {
    const result=await new GooglePlacesService().searchRestaurants({location:"Toronto",coordinates:{lat:43.65,lng:-79.38},radius:3,cuisines:["Italian"],priceRanges:[1,3],dietaryRestrictions:["vegan"],openNow:true});
    assert.equal(result.length,1);assert.equal(sent.radius,3000);assert.deepEqual(sent.priceRanges,[1,3]);assert.deepEqual(sent.dietaryRestrictions,["vegan"]);assert.equal(sent.openNow,true);
  } finally {globalThis.fetch=prior;}
});

test("browser service surfaces error bodies and rejects malformed success responses", async () => {
  const prior=globalThis.fetch;
  const preferences={location:"Toronto",coordinates:{lat:43.65,lng:-79.38},radius:3,cuisines:[],priceRanges:[],dietaryRestrictions:[]};
  try {
    globalThis.fetch=(async()=>Response.json({error:"Service quota reached"},{status:503})) as typeof fetch;
    await assert.rejects(new GooglePlacesService().searchRestaurants(preferences),/Service quota reached/);
    globalThis.fetch=(async()=>Response.json({status:"OK"})) as typeof fetch;
    await assert.rejects(new GooglePlacesService().searchRestaurants(preferences),/unexpected response/);
  } finally {globalThis.fetch=prior;}
});
