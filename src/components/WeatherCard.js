import React from "react";
import { useWeather } from "../App";

function getOutfitSuggestion(temp, condition) {
  if (condition.includes("rain")) return "Take an umbrella 🌧️";
  if (temp < 10) return "Wear a warm jacket 🧥";
  if (temp >= 10 && temp < 20) return "Light sweater recommended 🧶";
  if (temp >= 20 && temp < 30) return "T-shirt weather 👕";
  return "Sunglasses suggested 😎";
}

function WeatherCard() {
  const { weather } = useWeather();
  const { main, weather: weatherInfo, wind, name } = weather;
  const condition = weatherInfo[0].description;
  const suggestion = getOutfitSuggestion(main.temp, condition.toLowerCase());

  return (
    <div className="weather-card">
      <h2>{name}</h2>
      <p>Temperature: {main.temp}°C</p>
      <p>Condition: {condition}</p>
      <p>Humidity: {main.humidity}%</p>
      <p>Wind Speed: {wind.speed} m/s</p>
      <strong>{suggestion}</strong>
    </div>
  );
}

export default WeatherCard;
