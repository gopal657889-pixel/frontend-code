import React, { useState, useRef, useEffect } from "react";
import { useWeather } from "../App";
import { API_KEY } from "../config";

function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

function SearchBar() {
  const { fetchWeather } = useWeather();
  const [city, setCity] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const debouncedCity = useDebounce(city, 300);
  const inputRef = useRef(null);

  useEffect(() => {
    async function fetchSuggestions() {
      if (!debouncedCity || debouncedCity.trim().length < 2) {
        setSuggestions([]);
        setOpen(false);
        return;
      }
      try {
        const res = await fetch(
          `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(
            debouncedCity
          )}&limit=5&appid=${API_KEY}`
        );
        if (!res.ok) throw new Error("Suggestion fetch failed");
        const data = await res.json();
        const normalized = data.map((d) => {
          let label = d.name;
          if (d.state) label += `, ${d.state}`;
          if (d.country) label += `, ${d.country}`;
          return { label };
        });
        setSuggestions(normalized);
        setOpen(normalized.length > 0);
        setSelectedIndex(-1);
      } catch {
        setSuggestions([]);
        setOpen(false);
      }
    }
    fetchSuggestions();
  }, [debouncedCity]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const chosen = selectedIndex >= 0 ? suggestions[selectedIndex].label : city;
    if (chosen && chosen.trim()) {
      fetchWeather(chosen);
      setCity("");
      setSuggestions([]);
      setOpen(false);
    }
  };

  const handleSelect = (label) => {
    fetchWeather(label);
    setCity("");
    setSuggestions([]);
    setOpen(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e) => {
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0) {
        handleSelect(suggestions[selectedIndex].label);
      } else {
        handleSubmit(e);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  useEffect(() => {
    const onClickOutside = (e) => {
      if (inputRef.current && !inputRef.current.parentElement.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <div className="search-wrapper">
      <form onSubmit={handleSubmit} className="search-bar" autoComplete="off">
        <input
          ref={inputRef}
          type="text"
          placeholder="Enter city..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setOpen(suggestions.length > 0)}
        />
        <button type="submit">Search</button>
      </form>

      {open && suggestions.length > 0 && (
        <ul className="suggestions" role="listbox">
          {suggestions.map((s, i) => (
            <li
              key={s.label}
              className={selectedIndex === i ? "active" : ""}
              onMouseEnter={() => setSelectedIndex(i)}
              onMouseDown={(e) => {
                e.preventDefault();
                handleSelect(s.label);
              }}
            >
              {s.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default SearchBar;
