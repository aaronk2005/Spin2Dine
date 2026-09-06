import { SpinFlow } from "@/components/spin-flow";
import { useAuth } from "@/contexts/auth-context";
import { useSavedPlaces } from "@/hooks/use-saved-places";
import { SpoonMark } from "@/components/spoon-mark";
import { LocationInput } from "@/components/location-input";
import { RestaurantDetail, PhotoCredits } from "@/components/restaurant-detail";
import { RestaurantPhoto } from "@/components/restaurant-media";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Bookmark, Check, ChevronDown, Clock3, Compass, LocateFixed, MapPin, Search, SlidersHorizontal, Star, Utensils, X, UserRound, RotateCw } from "lucide-react";
import { DiscoveryWheel } from "@/components/discovery-wheel";
import { googlePlacesService as places } from "@/lib/google-places";
import type { Restaurant, UserPreferences } from "@/types/restaurant";

const cuisines = ["Italian", "Japanese", "Mexican", "Indian", "Thai", "Chinese", "Korean", "Mediterranean", "American", "Vietnamese", "French", "Spanish"];
const inspiration = [
  { name: "Italian", subtitle: "Pizza, pasta & risotto", image: "photo-1551183053-bf91a1d81141" },
  { name: "Japanese", subtitle: "Sushi, ramen & izakaya", image: "photo-1579871494447-9811cf80d66c" },
  { name: "Mexican", subtitle: "Tacos, burritos & more", image: "photo-1565299585323-38d6b0865b47" },
];
function readList(key: string): Restaurant[] {
  try { const value = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(value) ? value.filter(item => item && typeof item.place_id === "string" && typeof item.name === "string").slice(0, 50) : []; } catch { return []; }
}
export default function Home() {
  const [tab, setTab] = useState<"discover" | "saved" | "recent">("discover");
  const [location, setLocation] = useState("");
  const [coordinates, setCoordinates] = useState<UserPreferences["coordinates"]>();
  const [cuisine, setCuisine] = useState("");
  const [radius, setRadius] = useState(5);
  const [prices, setPrices] = useState<number[]>([]);
  const [diet, setDiet] = useState<string[]>([]);
  const [openNow, setOpenNow] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [sort, setSort] = useState("recommended");
  const {session, loading: authLoading, openAuth} = useAuth();
  const saves = useSavedPlaces();
  const saved = saves.saved;
  const [flowPreferences,setFlowPreferences] = useState<UserPreferences | null>(null);
  const recentOwner=session?.user.id || "guest";
  const recentKey=session ? `spin2dine:recent:${session.user.id}` : "spin2dine:recent";
  const [recentState,setRecentState]=useState({owner:"guest",places:readList("spin2dine:recent")});
  const recent=recentState.owner===recentOwner ? recentState.places : [];
  useEffect(()=>{setRecentState({owner:recentOwner,places:readList(recentKey)});},[recentOwner,recentKey]);
  const [selected, setSelected] = useState<Restaurant | null>(null);
  const spinOpener=useRef<HTMLElement|null>(null);
  const detailOpener=useRef<HTMLElement|null>(null);
  const [lastSearch, setLastSearch] = useState<UserPreferences | null>(null);
  const request = useRef<AbortController>();
  const locationInput = useRef<HTMLInputElement>(null);
  const locationVersion = useRef(0);
  useEffect(() => () => { request.current?.abort(); locationVersion.current++; }, []);
  function persist(key: string, value: Restaurant[]) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { setNotice("Browser storage is unavailable. Your list will last until you close this page."); return false; }
  }
  async function toggleSaved(r: Restaurant) {
    try { const message = await saves.toggle(r); if(message) setNotice(message); return message; }
    catch(error) {const message=error instanceof Error ? error.message : "Couldn't save this place. Please try again.";setNotice(message);return message;}
  }
  function startSpinFlow() {
    if(!location.trim() && !coordinates) {setError("Enter a location before spinning."); locationInput.current?.focus(); return;}
    setError("");
    spinOpener.current=document.activeElement as HTMLElement;
    setFlowPreferences({location,coordinates,radius,cuisines:[],priceRanges:prices,dietaryRestrictions:diet,openNow});
  }
  function openRestaurant(r: Restaurant) {
    detailOpener.current=flowPreferences ? spinOpener.current : document.activeElement as HTMLElement;
    setSelected(r);
    const next = [r, ...recent.filter(item => item.place_id !== r.place_id)].slice(0, 20);
    setRecentState({owner:recentOwner,places:next}); persist(recentKey, next);
  }
  async function search(nextCuisine = cuisine) {
    if (!location.trim() && !coordinates) { setError("Enter a city or address to search nearby."); locationInput.current?.focus(); return; }
    request.current?.abort();
    const controller = new AbortController(); request.current = controller;
    setLoading(true); setError(""); setTab("discover");
    try {
      const point = coordinates || await places.geocodeAddress(location.trim(), controller.signal);
      if (!point) throw new Error("We couldn't find that location. Try a city name or a full address.");
      const preferences: UserPreferences = { location, coordinates: point, radius, cuisines: nextCuisine ? [nextCuisine] : [], cuisineType: nextCuisine, priceRanges: prices, dietaryRestrictions: diet, openNow };
      const result = await places.searchRestaurants(preferences, controller.signal);
      if (controller.signal.aborted) return;
      setRestaurants(result); setLastSearch(preferences); setSearched(true);
    } catch (e) {
      if (!controller.signal.aborted) setError(e instanceof Error ? e.message : "Search is unavailable. Please try again.");
    } finally { if (!controller.signal.aborted) setLoading(false); }
  }
  function locate() {
    if (!navigator.geolocation) { setError("Location isn't available in this browser. Enter a city or address instead."); return; }
    const version = ++locationVersion.current;
    setLocating(true); setError("");
    navigator.geolocation.getCurrentPosition(position => {
      if (version !== locationVersion.current) return;
      setCoordinates({lat: position.coords.latitude, lng: position.coords.longitude}); setLocation("Current location"); setLocating(false);
    }, () => {
      if (version !== locationVersion.current) return;
      setLocating(false); setError("We couldn't access your location. Enter a city or address instead.");
    }, {timeout: 10000, maximumAge: 60000});
  }
  function chooseCuisine(value: string) {
    setCuisine(value); setTab("discover");
    if (location.trim() || coordinates) void search(value);
    else { setNotice(`${value} selected. Enter a location to search.`); locationInput.current?.focus(); }
  }
  let list = tab === "saved" ? saved : tab === "recent" ? recent : restaurants;
  list = [...list];
  const distance = (r: Restaurant) => lastSearch?.coordinates && r.geometry?.location ? places.calculateDistance(lastSearch.coordinates.lat, lastSearch.coordinates.lng, r.geometry.location.lat, r.geometry.location.lng) : Infinity;
  if (sort === "rating") list.sort((a,b) => (b.rating || 0) - (a.rating || 0));
  if (sort === "distance") list.sort((a,b) => distance(a) - distance(b));
  if (sort === "price") list.sort((a,b) => (a.price_level ?? 9) - (b.price_level ?? 9));
  const filtersChanged = !!lastSearch && (lastSearch.location !== location || lastSearch.radius !== radius || lastSearch.cuisineType !== cuisine || JSON.stringify(lastSearch.priceRanges) !== JSON.stringify(prices) || JSON.stringify(lastSearch.dietaryRestrictions) !== JSON.stringify(diet) || lastSearch.openNow !== openNow);
  const wheelItems = cuisines.map(name => ({id:name,name}));
  const hasFilters = prices.length > 0 || radius !== 5 || diet.length > 0 || openNow;
  function resetFilters() { setPrices([]); setRadius(5); setDiet([]); setOpenNow(false); }
  function backToDiscover() {
    setTab("discover");
    requestAnimationFrame(() => locationInput.current?.focus());
  }
  return <div className="app-shell">
    <a className="skip-link" href="#main-content">Skip to discovery</a>
    <header className="site-header">
      <div className="header-inner">
        <a href="/" className="wordmark" aria-label="Spin2Dine home">
          <span className="brand-icon"><SpoonMark size={30}/></span>
          <span className="brand-name">Spin<span>2</span>Dine</span>
        </a>
        <nav aria-label="Main navigation">
          {([{id:"discover", name:"Discover", Icon:Compass}, {id:"saved",name:"Saved",Icon:Bookmark}, {id:"recent",name:"Recent",Icon:Clock3}] as const).map(({id,name,Icon}) =>
            <button key={id} className={tab === id ? "nav-link active" : "nav-link"} onClick={() => setTab(id)} aria-current={tab === id ? "page" : undefined}>
              <Icon size={18}/><span>{name}</span>{id === "saved" && saved.length > 0 && <small>{saved.length}</small>}
            </button>
          )}
        </nav>
        <button className="account-button" onClick={()=>openAuth(session ? "account" : "login")} disabled={authLoading}><UserRound size={18}/><span>{authLoading ? "Loading…" : session ? "Account" : "Sign in"}</span></button>
      </div>
    </header>
    <main className="discovery-main" id="main-content">
      <div className="page-heading">
        <h1>{tab === "discover" ? "Where do you want to eat?" : tab === "saved" ? "Saved places" : "Recently viewed"}</h1>
        {tab !== "discover" && <p>{tab === "saved" ? session ? "Your saved restaurants, synced to your account." : "Your saved restaurants, stored on this device." : "The last 20 restaurants you opened on this device."}</p>}
      </div>
      {tab === "discover" && <section className="search-section" aria-label="Restaurant search">
        <form className="search-bar" onSubmit={event => {event.preventDefault(); void search();}}>
          <label className="location-field">
            <MapPin size={20}/><span><span className="field-caption">Location</span>
              <LocationInput inputRef={locationInput} value={location} onChange={value => { locationVersion.current++; setLocating(false); setCoordinates(undefined); setLocation(value); }}/>
            </span>
          </label>
          <button className="locate-button" type="button" onClick={locate} disabled={locating} aria-label="Use my current location" title="Use my current location"><LocateFixed size={20} className={locating ? "loading-icon" : ""}/></button>
          <label className="cuisine-field">
            <Utensils size={20}/><span><span className="field-caption">Cuisine</span>
              <select aria-label="Cuisine" value={cuisine} onChange={event => setCuisine(event.target.value)}><option value="">All cuisines</option>{cuisines.map(name => <option key={name}>{name}</option>)}</select>
            </span>
          </label>
          <button className="primary-button search-submit" disabled={loading || locating}><Search size={18} className={loading ? "loading-icon" : ""}/><span>{loading ? "Searching…" : "Search restaurants"}</span></button>
        </form>
        <div className="filter-row">
          <div className="price-filter" role="group" aria-label="Price range">
            <button type="button" className={!prices.length ? "selected" : ""} aria-pressed={!prices.length} onClick={() => setPrices([])}>Any price</button>
            {[1,2,3,4].map(price => <button type="button" key={price} className={prices.includes(price) ? "selected" : ""} aria-pressed={prices.includes(price)} aria-label={`Price ${"$".repeat(price)}`} onClick={() => setPrices(current => current.includes(price) ? current.filter(p => p !== price) : [...current, price])}>{"$".repeat(price)}</button>)}
          </div>
          <label className="filter-select"><MapPin size={15}/><select aria-label="Search radius" value={radius} onChange={e => setRadius(Number(e.target.value))}>{[1,3,5,10,15,25,50].map(value => <option key={value} value={value}>Within {value} km</option>)}</select><ChevronDown size={13}/></label>
          <button className={`filter-pill ${openNow ? "selected" : ""}`} aria-pressed={openNow} onClick={() => setOpenNow(!openNow)}><span className="open-dot"/>Open now{openNow && <Check size={14}/>}</button>
          <button className={`filter-pill ${filtersOpen || diet.length ? "selected" : ""}`} aria-expanded={filtersOpen} aria-controls="diet-filters" onClick={() => setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={15}/>Dietary{diet.length > 0 && ` (${diet.length})`}<ChevronDown size={13}/></button>
          {hasFilters && <button className="reset-filters" onClick={resetFilters}>Reset filters</button>}
        </div>
        {filtersOpen && <div className="diet-panel" id="diet-filters">
          <div>{["vegetarian","vegan","gluten-free","halal"].map(value => <button key={value} aria-pressed={diet.includes(value)} className={`filter-pill ${diet.includes(value) ? "selected" : ""}`} onClick={() => setDiet(current => current.includes(value) ? current.filter(d => d !== value) : [...current,value])}>{diet.includes(value) && <Check size={14}/>}<span className="capitalize">{value}</span></button>)}</div>
          <p>Confirm dietary requirements directly with the restaurant.</p>
        </div>}
        {error && <div className="error-banner" role="alert"><span>{error}</span><button className="text-button" onClick={() => void search()} disabled={loading}>Try again<ArrowRight size={15}/></button></div>}
      </section>}
      {tab === "saved" && !session && <div className="saved-account-prompt"><span>Sign in to keep your saved places across devices.</span><button className="text-button" onClick={()=>openAuth("login")}>Sign in<ArrowRight size={15}/></button></div>}
      {tab === "saved" && session && saves.guestCount>0 && <div className="saved-account-prompt"><span>{saves.guestCount} saved places on this device</span><button className="text-button" onClick={()=>void saves.importGuest()} disabled={!saves.ready || saves.importing}>{saves.importing ? "Importing…" : "Add to account"}</button></div>}
      {saves.error && <div className="error-banner" role="alert"><span>{saves.error}</span><button className="text-button" onClick={saves.reload}>Retry saved places</button></div>}
      {notice && <div className="notice-banner" role="status">{notice}<button aria-label="Dismiss notification" onClick={() => setNotice("")}><X size={16}/></button></div>}
      <div className={`content-layout ${tab !== "discover" ? "collection-layout" : ""}`}>
        <section className="results-section" aria-label={tab === "discover" ? "Discover restaurants" : tab === "saved" ? "Saved restaurants" : "Recent restaurants"}>
          <div className="section-heading">
            <h2>{tab !== "discover" ? `${list.length} ${list.length === 1 ? "restaurant" : "restaurants"}` : searched ? `${lastSearch?.cuisineType || "Restaurants"} near ${lastSearch?.location === "Current location" ? "you" : lastSearch?.location}` : "Browse cuisines"}</h2>
            {(searched || tab !== "discover") && <label className="sort-select"><span className="sr-only">Sort restaurants</span><select aria-label="Sort restaurants" value={sort} onChange={e => setSort(e.target.value)}><option value="recommended">Default order</option><option value="rating">Highest rated</option><option value="price">Price: low to high</option>{lastSearch?.coordinates && <option value="distance">Nearest first</option>}</select><ChevronDown size={14}/></label>}
          </div>
          {tab === "discover" && filtersChanged && !loading && <div className="filter-change-note">Filters changed.<button onClick={() => void search()}>Update results<ArrowRight size={14}/></button></div>}
          {(loading && tab === "discover") || (saves.loading && tab === "saved") ? <div className="restaurant-grid" role="status" aria-label={tab === "saved" ? "Loading saved places" : "Finding nearby restaurants"}>{[1,2,3,4].map(i => <div className="skeleton-card" key={i}><div/><span/><span/></div>)}</div> : tab === "discover" && !searched ? <>
            <div className="inspiration-grid">{inspiration.map(item => <button key={item.name} className={`inspiration-card ${cuisine === item.name ? "is-selected" : ""}`} aria-pressed={cuisine === item.name} onClick={() => chooseCuisine(item.name)}>
              <div className="inspiration-photo"><img src={`https://images.unsplash.com/${item.image}?auto=format&fit=crop&w=700&q=85`} alt={`${item.name} food`}/>{cuisine === item.name && <span className="cuisine-selected"><Check size={17}/></span>}</div>
              <div className="cuisine-card-title"><h3>{item.name}</h3><ArrowUpRight size={17}/></div><p>{item.subtitle}</p>
            </button>)}</div>
            <div className="browse-cuisines">{cuisines.filter(name => !["Italian","Japanese","Mexican"].includes(name)).map(name => <button className={cuisine === name ? "selected" : ""} aria-pressed={cuisine === name} key={name} onClick={() => chooseCuisine(name)}>{name}</button>)}</div>
          </> : list.length === 0 ? <div className="empty-state">
            <span>{tab === "saved" ? <Bookmark size={28}/> : tab === "recent" ? <Clock3 size={28}/> : <Search size={28}/>}</span>
            <h3>{tab === "saved" ? "No saved places yet" : tab === "recent" ? "No recently viewed places" : "No restaurants found"}</h3>
            <p>{tab === "saved" ? "Save a restaurant using the bookmark on its photo." : tab === "recent" ? "Restaurants you open will appear here." : "Try a larger distance, another cuisine, or fewer filters."}</p>
            <button className="secondary-button" onClick={backToDiscover}>{tab === "discover" ? "Edit search" : "Find restaurants"}<ArrowRight size={16}/></button>
          </div> : <>
            {tab === "discover" && <p className="results-note">{list.length} {list.length === 1 ? "restaurant" : "restaurants"} · Within {lastSearch?.radius} km · {lastSearch?.priceRanges.length ? lastSearch.priceRanges.map(p => "$".repeat(p)).join(" / ") : "All prices"}{lastSearch?.openNow ? " · Open now" : ""}</p>}
            <div className="restaurant-grid">{list.map(r => <article className="restaurant-card" key={r.place_id}>
              <div className="restaurant-image"><button className="photo-button" onClick={() => openRestaurant(r)} aria-label={`View ${r.name}`}><RestaurantPhoto restaurant={r}/></button><button className={`save-button ${saved.some(item => item.place_id === r.place_id) ? "is-saved" : ""}`} aria-label={`${saved.some(item => item.place_id === r.place_id) ? "Unsave" : "Save"} ${r.name}`} aria-pressed={saved.some(item => item.place_id === r.place_id)} disabled={!saves.ready || saves.pendingIds.includes(r.place_id)} onClick={() => void toggleSaved(r)}><Bookmark size={19}/></button></div>
              <PhotoCredits credits={r.photos?.[0]?.html_attributions}/>
              <div className="restaurant-title"><button onClick={() => openRestaurant(r)}><h3>{r.name}</h3></button>{r.rating !== undefined && <span className="rating"><Star size={13} fill="currentColor"/>{r.rating.toFixed(1)}</span>}</div>
              <p className="restaurant-meta">{places.formatPriceLevel(r.price_level)}{r.user_ratings_total !== undefined && ` · ${r.user_ratings_total.toLocaleString()} reviews`}{tab === "discover" && Number.isFinite(distance(r)) && ` · ${distance(r).toFixed(1)} km`}</p>
              <p className="restaurant-address"><MapPin size={13}/>{r.vicinity || r.formatted_address || "Address unavailable"}</p>
              <div className="restaurant-bottom"><span className={tab === "discover" && r.opening_hours?.open_now === true ? "open-label" : "hours-label"}>{tab !== "discover" ? "View current hours in details" : r.opening_hours?.open_now === true ? "Open now" : r.opening_hours?.open_now === false ? "Closed now" : "Hours unavailable"}</span><button className="text-button" onClick={() => openRestaurant(r)}>Details<ArrowUpRight size={15}/></button></div>
            </article>)}</div>
            <div className="google-credit">Restaurant information from <a href="https://maps.google.com" target="_blank" rel="noreferrer">Google Maps</a></div>
          </>}
        </section>
        {tab === "discover" && <div className="side-column"><DiscoveryWheel items={wheelItems} onStart={startSpinFlow} disabled={loading || locating} onSelect={chooseCuisine}/></div>}
      </div>
    </main>
    {flowPreferences && <SpinFlow preferences={flowPreferences} onClose={()=>setFlowPreferences(null)} onView={restaurant=>{setFlowPreferences(null);openRestaurant(restaurant);}} onSave={toggleSaved} savedIds={saved.map(r=>r.place_id)} savePending={saves.ready ? saves.pendingIds : ["__all__"]}/> }
    {selected && <RestaurantDetail restaurant={selected} returnFocus={detailOpener.current} saved={saved.some(item => item.place_id === selected.place_id)} saveDisabled={!saves.ready || saves.pendingIds.includes(selected.place_id)} onSave={toggleSaved} onClose={() => setSelected(null)}/>}
  </div>;
}
