"use client";

import dynamic from "next/dynamic";
import { useState, useEffect } from "react";

// Dynamic import globe
const Globe = dynamic(() => import("react-globe.gl"), { ssr: false });

export default function Home() {
  const [selectedCity, setSelectedCity] = useState<any>(null);
  const [weather, setWeather] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [currency, setCurrency] = useState<any>(null);
  const [images, setImages] = useState<string[]>([]);
  const [chatResponse, setChatResponse] = useState<string>("");

  // Cities
  const cities = [
    {
      lat: 31.5204,
      lng: 74.3587,
      size: 0.3,
      color: "lime",
      label: "Lahore",
      currency: "PKR",
      info: "Heart of Pakistan 🇵🇰 – Famous for Lahore Fort, Badshahi Mosque, Food Street, and rich culture.",
    },
    {
      lat: 48.8566,
      lng: 2.3522,
      size: 0.3,
      color: "red",
      label: "Paris",
      currency: "EUR",
      info: "City of Love ❤️ – Eiffel Tower, Louvre Museum, French cuisine, fashion capital of the world.",
    },
    {
      lat: 35.6895,
      lng: 139.6917,
      size: 0.3,
      color: "yellow",
      label: "Tokyo",
      currency: "JPY",
      info: "Land of the Rising Sun ☀️ – Anime, Shibuya Crossing, Mount Fuji, and advanced technology.",
    },
    {
      lat: 40.7128,
      lng: -74.006,
      size: 0.3,
      color: "cyan",
      label: "New York",
      currency: "USD",
      info: "The Big Apple 🍎 – Times Square, Statue of Liberty, Broadway, and Wall Street.",
    },
  ];

  // Fetch Weather API
  useEffect(() => {
    if (selectedCity) {
      const fetchWeather = async () => {
        try {
          setError(null);
          setWeather(null);
          const apiKey = "YOUR_OPENWEATHER_API_KEY"; // replace with real key
          const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${selectedCity.lat}&lon=${selectedCity.lng}&units=metric&appid=${apiKey}`
          );
          if (!res.ok) throw new Error("Weather not available");
          const data = await res.json();
          setWeather(data);
        } catch (err: any) {
          setError(err.message);
        }
      };
      fetchWeather();
    }
  }, [selectedCity]);

  // Currency Converter API
  useEffect(() => {
    if (selectedCity) {
      const fetchCurrency = async () => {
        try {
          const res = await fetch(
            `https://api.exchangerate-api.com/v4/latest/${selectedCity.currency}`
          );
          const data = await res.json();
          setCurrency(data);
        } catch {
          setCurrency(null);
        }
      };
      fetchCurrency();
    }
  }, [selectedCity]);

  // Unsplash Images
  useEffect(() => {
    if (selectedCity) {
      const fetchImages = async () => {
        try {
          const apiKey = "YOUR_UNSPLASH_ACCESS_KEY"; // replace with real key
          const res = await fetch(
            `https://api.unsplash.com/search/photos?query=${selectedCity.label}&client_id=${apiKey}&per_page=3`
          );
          const data = await res.json();
          setImages(data.results.map((img: any) => img.urls.small));
        } catch {
          setImages([]);
        }
      };
      fetchImages();
    }
  }, [selectedCity]);

  // Simple Chatbot (mock)
  const askBot = (question: string) => {
    if (!selectedCity) return setChatResponse("❌ Please select a city first.");
    if (question.toLowerCase().includes("food"))
      return setChatResponse(`🍽 Best food in ${selectedCity.label}: Street food, local cuisines!`);
    if (question.toLowerCase().includes("best time"))
      return setChatResponse(`📅 Best time to visit ${selectedCity.label} is spring & autumn.`);
    setChatResponse(`ℹ️ ${selectedCity.label} is amazing! ${selectedCity.info}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-purple-900 via-indigo-900 to-black flex flex-col items-center justify-center p-6 text-white">
      {/* Header */}
      <h1 className="text-4xl font-bold mb-6 text-center">
        🌐 Created by Sheeza – AI 3D Travel Globe
      </h1>
      <p className="text-gray-300 mb-8 text-center max-w-2xl">
        Explore cities with weather, culture, images, currency & chatbot!
      </p>

      {/* Globe */}
      <div className="h-[600px] w-full max-w-5xl rounded-2xl overflow-hidden shadow-2xl border border-purple-700">
        <Globe
          globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
          backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
          pointsData={cities}
          pointAltitude="size"
          pointColor="color"
          pointLabel={(d: any) => d.label}
          onPointClick={(city) => setSelectedCity(city)}
        />
      </div>

      {/* Info Card */}
      {selectedCity && (
        <div className="mt-6 bg-white/10 backdrop-blur-md p-6 rounded-2xl shadow-xl max-w-3xl w-full text-center border border-purple-500">
          <h2 className="text-2xl font-bold text-purple-300 mb-2">
            {selectedCity.label}
          </h2>
          <p className="text-gray-200 mb-3">{selectedCity.info}</p>

          {/* Weather */}
          {error && <p className="text-sm text-red-400">⚠️ {error}</p>}
          {weather ? (
            <p className="text-sm text-gray-300 mb-2">
              🌦 Weather: {weather.main?.temp}°C –{" "}
              {weather.weather?.[0]?.description}
            </p>
          ) : !error ? (
            <p className="text-sm text-gray-400">Loading weather...</p>
          ) : null}

          {/* Currency */}
          {currency ? (
            <p className="text-sm text-green-400 mb-2">
              💱 1 {selectedCity.currency} = {currency.rates?.USD} USD
            </p>
          ) : (
            <p className="text-sm text-gray-400">Loading currency...</p>
          )}

          {/* Images */}
          <div className="flex gap-3 mt-4 justify-center">
            {images.map((img, i) => (
              <img
                key={i}
                src={img}
                alt="city"
                className="w-32 h-24 rounded-lg shadow-lg object-cover"
              />
            ))}
          </div>

          {/* Chatbot */}
          <div className="mt-6">
            <input
              type="text"
              placeholder={`Ask about ${selectedCity.label}...`}
              className="w-full p-2 rounded bg-white/20 text-white"
              onKeyDown={(e) => {
                if (e.key === "Enter") askBot((e.target as HTMLInputElement).value);
              }}
            />
            {chatResponse && (
              <p className="mt-3 text-purple-300">{chatResponse}</p>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-10 text-sm text-gray-400">
        ✨ Proudly crafted by <span className="text-purple-400">Sheeza</span>
      </footer>
    </div>
  );
}
