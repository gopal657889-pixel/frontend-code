import React from "react";
import { useWeather } from "../App";

function HistoryList({ history }) {
  const { fetchWeather } = useWeather();
  return (
    <div className="history">
      <h3>Last Searched Cities</h3>
      <ul>
        {history.map((city, idx) => (
          <li key={idx} onClick={() => fetchWeather(city)}>
            {city}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default HistoryList;
