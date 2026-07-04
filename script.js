// --------- CONFIG ---------
const apiKey = "38195e121b9277f1e0a25248fc47f5bf"; // <-- your OpenWeatherMap API key
// --------------------------

// Elements
const searchBtn = document.getElementById("search-btn");
const cityInput = document.getElementById("city-input");
const weatherResult = document.getElementById("weather-result");
const info = document.getElementById("info");
const debugBox = document.getElementById("debug");
const debugText = document.getElementById("debug-text");

// Press Enter to search
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchBtn.click();
});

// Button click handler
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  weatherResult.hidden = true;
  debugBox.hidden = true;
  debugText.textContent = "";

  if (!city) {
    info.textContent = "Please type a city name (e.g. Lahore).";
    return;
  }

  if (!apiKey || apiKey === "YOUR_API_KEY_HERE") {
    info.textContent = "API key missing. Put your OpenWeatherMap API key into script.js.";
    console.error("Missing API key in script.js (apiKey variable).");
    debugBox.hidden = false;
    debugText.textContent =
      "Missing API key: edit script.js and set const apiKey = 'YOUR_REAL_KEY';";
    return;
  }

  info.textContent = "Searching…";
  getWeather(city);
});

async function getWeather(city) {
  const encodedCity = encodeURIComponent(city);
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodedCity}&appid=${apiKey}&units=metric`;

  try {
    const res = await fetch(url);
    console.log("Fetch:", url);
    console.log("Response status:", res.status, res.statusText);

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.warn("Non-OK response text:", text);
      handleHTTPError(res.status, text);
      return;
    }

    const data = await res.json();
    console.log("Weather JSON:", data);

    if (!data || !data.weather || !data.main) {
      throw new Error("API returned unexpected data format.");
    }

    showWeather(data);
    info.textContent = `Weather for ${data.name}, ${data.sys?.country || ""}`;
    weatherResult.hidden = false;
    debugBox.hidden = true;
  } catch (err) {
    console.error("Fetch/processing error:", err);
    info.textContent = "Something went wrong. See debug for details.";
    debugBox.hidden = false;
    debugText.textContent = `Error: ${err.message}\n\nCheck console for full stack trace.`;
  }
}

function handleHTTPError(status, bodyText) {
  debugBox.hidden = false;
  debugText.textContent = `HTTP ${status}\n\nResponse body (first 1000 chars):\n${bodyText.slice(
    0,
    1000
  )}`;

  if (status === 401) {
    info.textContent =
      "Unauthorized (401). Your API key is invalid or not authorized. Check your key.";
    console.error("401 Unauthorized - likely invalid API key.");
  } else if (status === 404) {
    info.textContent = "City not found (404). Check the city name spelling.";
  } else if (status === 429) {
    info.textContent =
      "Too many requests (429). You hit the API rate limit. Try again later.";
  } else {
    info.textContent = `Server returned ${status}. See debug for details.`;
  }
}

function showWeather(data) {
  const iconUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  const desc = data.weather[0].description;
  const temp = data.main.temp;
  const humidity = data.main.humidity;
  const wind = data.wind.speed;

  weatherResult.innerHTML = `
    <img src="${iconUrl}" alt="${desc}">
    <h2>${escapeHtml(data.name)}, ${escapeHtml(data.sys.country || "")}</h2>
    <p style="text-transform:capitalize;">${escapeHtml(desc)}</p>
    <p>🌡️ ${temp} °C</p>
    <p>💧 Humidity: ${humidity}%</p>
    <p>🌬️ Wind: ${wind} m/s</p>
  `;
}

// Prevent injection
function escapeHtml(str) {
  if (!str && str !== 0) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
