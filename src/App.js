import React, { useState, useEffect, createContext, useContext } from "react";
import { API_KEY } from "./config";
import WeatherCard from "./components/WeatherCard";
import SearchBar from "./components/SearchBar";
import HistoryList from "./components/HistoryList";
import ThemeToggle from "./components/ThemeToggle";

const WeatherContext = createContext();
export const useWeather = () => useContext(WeatherContext);

// Toggle this to true for mock data instead of API calls
const USE_MOCK_API = true;

function App() {
  const [weather, setWeather] = useState(null);
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("weatherHistory")) || [];
    } catch {
      return [];
    }
  });
  const [error, setError] = useState("");
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("theme") || "light";
  });

  // Mock API function
  const mockApiFetch = (cityName) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          id: Date.now(),
          name: cityName,
          main: { temp: 22, humidity: 50 },
          weather: [{ description: "clear sky" }],
          wind: { speed: 2.5 },
        });
      }, 500);
    });
  };

  const fetchWeather = async (city) => {
    try {
      setError("");

      let data;
      if (USE_MOCK_API) {
        data = await mockApiFetch(city);
      } else {
        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
            city
          )}&appid=${API_KEY}&units=metric`
        );
        if (!res.ok) throw new Error("City not found");
        data = await res.json();
      }

      setWeather(data);
      setHistory((prev) => {
        const updated = [
          city,
          ...prev.filter((c) => c.toLowerCase() !== city.toLowerCase()),
        ].slice(0, 5);
        localStorage.setItem("weatherHistory", JSON.stringify(updated));
        return updated;
      });
    } catch (err) {
      setWeather(null);
      setError(err.message);
    }
  };

  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <WeatherContext.Provider value={{ weather, fetchWeather }}>
      <div className={`app ${theme}`}>
        <header>
          <h1>Weather-Based Outfit Recommender</h1>
          <ThemeToggle theme={theme} setTheme={setTheme} />
        </header>

        <SearchBar />
        {error && <p className="error">{error}</p>}
        {weather && <WeatherCard key={weather.id} />}
        <HistoryList history={history} />
      </div>
    </WeatherContext.Provider>
  );
}

export default App;
