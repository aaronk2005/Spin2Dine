import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { MapPin } from "lucide-react";
import { requestJson } from "@/lib/google-places";

type Prediction = {place_id: string; description: string};
export function LocationInput({value, onChange, inputRef}: {
  value: string; onChange: (value: string) => void; inputRef: RefObject<HTMLInputElement>;
}) {
  const [suggestions, setSuggestions] = useState<Prediction[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const focused = useRef(false);
  const selectedText = useRef("");
  const id = useId();
  useEffect(() => {
    setSuggestions([]); setOpen(false); setActive(-1);
    if (value.trim().length < 3 || value === "Current location" || value === selectedText.current || !focused.current) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const data = await requestJson(`/api/places/autocomplete?input=${encodeURIComponent(value)}`, {signal:controller.signal});
        if (!controller.signal.aborted && focused.current) {
          setSuggestions((data.predictions || []).slice(0,5)); setOpen(true);
        }
      } catch { /* Manual location search remains available when suggestions fail. */ }
    }, 300);
    return () => {clearTimeout(timer); controller.abort();};
  }, [value]);
  function choose(item: Prediction) {selectedText.current = item.description; onChange(item.description); setOpen(false); setSuggestions([]); setActive(-1); inputRef.current?.focus();}
  return <span className="location-combo">
    <input ref={inputRef} value={value} onChange={event => {selectedText.current=""; onChange(event.target.value);}} placeholder="City, neighborhood, or address" aria-label="City, neighborhood, or address" role="combobox" aria-autocomplete="list" aria-expanded={open && suggestions.length > 0} aria-controls={`${id}-list`} aria-activedescendant={open && active >= 0 ? `${id}-${active}` : undefined} autoComplete="off"
      onFocus={() => {focused.current=true; if(suggestions.length) setOpen(true);}}
      onBlur={() => {focused.current=false;setOpen(false);}}
      onKeyDown={event => {
        if(event.key === "Escape") {setOpen(false);setActive(-1);}
        if(!open || !suggestions.length) return;
        if(event.key === "ArrowDown") {event.preventDefault();setActive(current => (current+1)%suggestions.length);}
        if(event.key === "ArrowUp") {event.preventDefault();setActive(current => current <= 0 ? suggestions.length-1 : current-1);}
        if(event.key === "Enter" && active >= 0) {event.preventDefault();choose(suggestions[active]);}
      }}/>
    {open && suggestions.length > 0 && <span className="location-suggestions" id={`${id}-list`} role="listbox" aria-label="Suggested locations">{suggestions.map((item,index) => <span key={item.place_id} id={`${id}-${index}`} role="option" aria-selected={active === index} className={active === index ? "active" : ""} onPointerDown={event => event.preventDefault()} onClick={() => choose(item)}><MapPin size={15}/>{item.description}</span>)}<span className="suggestion-credit" role="presentation">Powered by Google Maps</span></span>}
  </span>;
}
