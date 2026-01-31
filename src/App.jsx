import { useState } from "react";
import "./App.css";
import {
  WiDaySunny,
  WiCloud,
  WiRain,
  WiThunderstorm,
  WiSnow,
  WiDayFog,
  WiThermometer,
  WiHumidity,
  WiStrongWind,
} from "react-icons/wi";
import { FaSearch } from "react-icons/fa";

const API_KEY = "a76060d3ebd1d01e6667f603f5a6fdbd";

function App() {
  const [pincode, setPincode] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getWeatherIcon = (condition, size = 24) => {
    const icons = {
      Clear: <WiDaySunny size={size} className="icon-sunny" />,
      Clouds: <WiCloud size={size} className="icon-cloudy" />,
      Rain: <WiRain size={size} className="icon-rain" />,
      Drizzle: <WiRain size={size} className="icon-drizzle" />,
      Thunderstorm: <WiThunderstorm size={size} className="icon-thunder" />,
      Snow: <WiSnow size={size} className="icon-snow" />,
      Mist: <WiDayFog size={size} className="icon-mist" />,
      Fog: <WiDayFog size={size} className="icon-fog" />,
      Haze: <WiDayFog size={size} className="icon-haze" />,
    };
    return (
      icons[condition] || <WiThermometer size={size} className="icon-default" />
    );
  };

  const fetchWeather = async (pincodeInput) => {
    if (!pincodeInput.trim()) return;

    setLoading(true);
    setError("");

    try {
      const currentResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?zip=${pincodeInput},IN&units=metric&appid=${API_KEY}`,
      );

      if (!currentResponse.ok) {
        throw new Error("Location not found. Please check the pincode.");
      }

      const currentData = await currentResponse.json();

      const forecastResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?zip=${pincodeInput},IN&units=metric&appid=${API_KEY}`,
      );

      const forecastData = await forecastResponse.json();

      const dailyForecast = [];
      const addedDates = new Set();

      forecastData.list.forEach((item) => {
        const date = item.dt_txt.split(" ")[0];
        const hour = item.dt_txt.split(" ")[1];

        if (!addedDates.has(date) && hour === "12:00:00") {
          addedDates.add(date);
          dailyForecast.push({
            date: new Date(item.dt * 1000),
            day: new Date(item.dt * 1000).toLocaleDateString("en-US", {
              weekday: "short",
            }),
            temp: Math.round(item.main.temp),
            condition: item.weather[0].main,
            icon: item.weather[0].icon,
          });
        }
      });

      setWeather({
        city: currentData.name,
        country: currentData.sys.country,
        temp: Math.round(currentData.main.temp),
        condition: currentData.weather[0].main,
        description: currentData.weather[0].description,
        humidity: currentData.main.humidity,
        wind: currentData.wind.speed,
        feelsLike: Math.round(currentData.main.feels_like),
      });

      setForecast(dailyForecast.slice(0, 7));
    } catch (err) {
      setError(
        err.message === "Location not found. Please check the pincode."
          ? "Location not found. Please check the pincode."
          : "Failed to fetch weather data.",
      );
      setWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchWeather(pincode);
  };

  return (
    <div className="app">
      <div className="weather-container">
        <h1 className="app-title">
          <WiDaySunny className="title-icon" /> Weather
        </h1>

        <form onSubmit={handleSubmit} className="search-form">
          <input
            type="text"
            placeholder="Enter pincode..."
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="search-button" disabled={loading}>
            {loading ? "..." : <FaSearch />}
          </button>
        </form>

        {error && <div className="error-message">{error}</div>}

        {weather && (
          <div className="weather-content">
            <div className="current-weather">
              <div className="weather-header">
                <h2 className="city-name">
                  {weather.city}, {weather.country}
                </h2>
              </div>

              <div className="weather-main">
                {getWeatherIcon(weather.condition, 80)}
                <span className="current-temp">{weather.temp}°C</span>
              </div>

              <p className="weather-description">{weather.description}</p>

              <div className="weather-details">
                <div className="detail-item">
                  <WiThermometer className="detail-icon" />
                  <span className="detail-label">Feels</span>
                  <span className="detail-value">{weather.feelsLike}°</span>
                </div>
                <div className="detail-item">
                  <WiHumidity className="detail-icon" />
                  <span className="detail-label">Humidity</span>
                  <span className="detail-value">{weather.humidity}%</span>
                </div>
                <div className="detail-item">
                  <WiStrongWind className="detail-icon" />
                  <span className="detail-label">Wind</span>
                  <span className="detail-value">{weather.wind} m/s</span>
                </div>
              </div>
            </div>

            <div className="forecast-section">
              <h3 className="forecast-title">7-Day Forecast</h3>
              <div className="forecast-grid">
                {forecast.map((day, index) => (
                  <div key={index} className="forecast-card">
                    <span className="forecast-day">{day.day}</span>
                    {getWeatherIcon(day.condition, 28)}
                    <span className="forecast-temp">{day.temp}°</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {!weather && !error && !loading && (
          <div className="empty-state">
            <FaSearch className="empty-icon" />
            <p>Enter pincode to see weather</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
