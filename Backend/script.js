"use strict";

const GEO_API  = "https://geocoding-api.open-meteo.com/v1/search";
const WX_API   = "https://api.open-meteo.com/v1/forecast";
const UNSPLASH = "https://source.unsplash.com/1600x900/?";

const WMO_MAP = {
  0:  { desc: "Clear Sky",           icon: "fas fa-sun",                 css: "sunny"  },
  1:  { desc: "Mainly Clear",        icon: "fas fa-sun",                 css: "sunny"  },
  2:  { desc: "Partly Cloudy",       icon: "fas fa-cloud-sun",           css: "cloudy" },
  3:  { desc: "Overcast",            icon: "fas fa-cloud",               css: "cloudy" },
  45: { desc: "Foggy",               icon: "fas fa-smog",                css: "foggy"  },
  48: { desc: "Depositing Rime",     icon: "fas fa-smog",                css: "foggy"  },
  51: { desc: "Light Drizzle",       icon: "fas fa-cloud-rain",          css: "rain"   },
  53: { desc: "Moderate Drizzle",    icon: "fas fa-cloud-rain",          css: "rain"   },
  55: { desc: "Dense Drizzle",       icon: "fas fa-cloud-rain",          css: "rain"   },
  61: { desc: "Slight Rain",         icon: "fas fa-cloud-showers-heavy", css: "rain"   },
  63: { desc: "Moderate Rain",       icon: "fas fa-cloud-showers-heavy", css: "rain"   },
  65: { desc: "Heavy Rain",          icon: "fas fa-cloud-showers-heavy", css: "rain"   },
  71: { desc: "Slight Snowfall",     icon: "fas fa-snowflake",           css: "snow"   },
  73: { desc: "Moderate Snowfall",   icon: "fas fa-snowflake",           css: "snow"   },
  75: { desc: "Heavy Snowfall",      icon: "fas fa-snowflake",           css: "snow"   },
  77: { desc: "Snow Grains",         icon: "fas fa-snowflake",           css: "snow"   },
  80: { desc: "Slight Showers",      icon: "fas fa-cloud-rain",          css: "rain"   },
  81: { desc: "Moderate Showers",    icon: "fas fa-cloud-rain",          css: "rain"   },
  82: { desc: "Violent Showers",     icon: "fas fa-cloud-showers-heavy", css: "rain"   },
  85: { desc: "Slight Snow Shower",  icon: "fas fa-snowflake",           css: "snow"   },
  86: { desc: "Heavy Snow Shower",   icon: "fas fa-snowflake",           css: "snow"   },
  95: { desc: "Thunderstorm",        icon: "fas fa-bolt",                css: "storm"  },
  96: { desc: "Thunderstorm + Hail", icon: "fas fa-bolt",                css: "storm"  },
  99: { desc: "Heavy Thunderstorm",  icon: "fas fa-bolt",                css: "storm"  },
};

const UNSPLASH_KEYS = {
  sunny:  ["sunny+day+landscape","blue+sky+sunshine","summer+sunshine"],
  cloudy: ["cloudy+sky+landscape","overcast+sky","moody+clouds"],
  rain:   ["rainy+day+city","rain+storm+nature","rain+drops+window"],
  snow:   ["snow+winter+landscape","snowfall+forest","blizzard+snow"],
  foggy:  ["foggy+morning+forest","misty+mountains","fog+landscape"],
  storm:  ["thunderstorm+lightning","storm+dark+clouds","lightning+bolt+sky"],
};

const WORLD_CITIES = [
  { city: "London",    country: "United Kingdom", flag: "🇬🇧", lat: 51.5085,  lon: -0.1257  },
  { city: "New York",  country: "United States",  flag: "🇺🇸", lat: 40.7128,  lon: -74.006  },
  { city: "Tokyo",     country: "Japan",          flag: "🇯🇵", lat: 35.6895,  lon: 139.6917 },
  { city: "Dubai",     country: "UAE",            flag: "🇦🇪", lat: 25.2048,  lon: 55.2708  },
  { city: "Paris",     country: "France",         flag: "🇫🇷", lat: 48.8566,  lon: 2.3522   },
  { city: "Sydney",    country: "Australia",      flag: "🇦🇺", lat: -33.8688, lon: 151.2093 },
  { city: "Cairo",     country: "Egypt",          flag: "🇪🇬", lat: 30.0444,  lon: 31.2357  },
  { city: "Lagos",     country: "Nigeria",        flag: "🇳🇬", lat: 6.4541,   lon: 3.3947   },
  { city: "Moscow",    country: "Russia",         flag: "🇷🇺", lat: 55.7558,  lon: 37.6176  },
  { city: "São Paulo", country: "Brazil",         flag: "🇧🇷", lat: -23.5505, lon: -46.6333 },
  { city: "Mumbai",    country: "India",          flag: "🇮🇳", lat: 19.0760,  lon: 72.8777  },
  { city: "Nairobi",   country: "Kenya",          flag: "🇰🇪", lat: -1.2921,  lon: 36.8219  },
];

let currentUnit = "C";
let heroData    = null;

document.addEventListener("DOMContentLoaded", () => {
  startClock();
  createRainDrops();
  createSnowFlakes();
  setupSearch();
  loadHero("Lagos", "Nigeria", 6.4541, 3.3947);
  loadWorldCards();
});

function startClock() {
  const el = document.getElementById("headerTime");
  function tick() {
    const now  = new Date();
    const opts = { weekday:"short", month:"short", day:"numeric", hour:"2-digit", minute:"2-digit" };
    el.textContent = now.toLocaleString("en-US", opts);
  }
  tick();
  setInterval(tick, 30000);
}

function createRainDrops() {
  const layer = document.getElementById("rainLayer");
  for (let i = 0; i < 120; i++) {
    const d = document.createElement("div");
    d.className = "raindrop";
    d.style.left              = Math.random() * 100 + "%";
    d.style.height            = (8 + Math.random() * 18) + "px";
    d.style.animationDuration = (0.4 + Math.random() * 0.6) + "s";
    d.style.animationDelay    = (Math.random() * 2) + "s";
    d.style.opacity           = (0.4 + Math.random() * 0.5).toString();
    layer.appendChild(d);
  }
}

function createSnowFlakes() {
  const layer  = document.getElementById("snowLayer");
  const flakes = ["❄","❅","❆","*","·"];
  for (let i = 0; i < 80; i++) {
    const s = document.createElement("div");
    s.className   = "snowflake";
    s.textContent = flakes[Math.floor(Math.random() * flakes.length)];
    s.style.left              = Math.random() * 100 + "%";
    s.style.fontSize          = (8 + Math.random() * 14) + "px";
    s.style.animationDuration = (4 + Math.random() * 8) + "s";
    s.style.animationDelay    = (Math.random() * 6) + "s";
    layer.appendChild(s);
  }
}

async function fetchWeather(lat, lon) {
  const params = [
    `latitude=${lat}`,
    `longitude=${lon}`,
    `current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,visibility`,
    `daily=temperature_2m_max,temperature_2m_min,weather_code`,
    `timezone=auto`,
    `forecast_days=7`
  ].join("&");
  const res = await fetch(`${WX_API}?${params}`);
  if (!res.ok) throw new Error("Weather fetch failed");
  return res.json();
}

async function geocodeCity(query) {
  const res = await fetch(`${GEO_API}?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
  if (!res.ok) throw new Error("Geocode failed");
  return res.json();
}

function getSeason(lat, month) {
  const isNorth = lat >= 0;
  if (isNorth) {
    if (month >= 3 && month <= 5)  return { name: "Spring", icon: "🌸" };
    if (month >= 6 && month <= 8)  return { name: "Summer", icon: "☀️" };
    if (month >= 9 && month <= 11) return { name: "Autumn", icon: "🍂" };
    return                                { name: "Winter", icon: "❄️" };
  } else {
    if (month >= 3 && month <= 5)  return { name: "Autumn", icon: "🍂" };
    if (month >= 6 && month <= 8)  return { name: "Winter", icon: "❄️" };
    if (month >= 9 && month <= 11) return { name: "Spring", icon: "🌸" };
    return                                { name: "Summer", icon: "☀️" };
  }
}

function toF(c)    { return Math.round(c * 9/5 + 32); }
function fmt(c)    { return currentUnit === "C" ? Math.round(c) : toF(c); }
function unitLabel(){ return currentUnit === "C" ? "°C" : "°F"; }

function getBgImage(css, cityName) {
  const tags = UNSPLASH_KEYS[css] || UNSPLASH_KEYS.sunny;
  const tag  = tags[Math.floor(Math.random() * tags.length)];
  const seed = cityName.replace(/\s/g,"").toLowerCase();
  return `${UNSPLASH}${tag}&sig=${seed}`;
}

function applyTheme(css) {
  document.body.className = "";
  document.body.classList.add(`theme-${css}`);
  document.getElementById("rainLayer").style.display = (css === "rain" || css === "storm") ? "block" : "none";
  document.getElementById("snowLayer").style.display = (css === "snow") ? "block" : "none";
}

async function loadHero(city, country, lat, lon) {
  showLoading(true);
  try {
    const data   = await fetchWeather(lat, lon);
    const cur    = data.current;
    const wmo    = WMO_MAP[cur.weather_code] || WMO_MAP[0];
    const season = getSeason(lat, new Date().getMonth() + 1);

    heroData = { city, country, lat, lon, data };
    applyTheme(wmo.css);

    document.getElementById("heroBg").style.backgroundImage = `url('${getBgImage(wmo.css, city)}')`;
    document.getElementById("heroCity").textContent         = city;
    document.getElementById("heroCountry").textContent      = country;
    document.getElementById("heroTempVal").textContent      = fmt(cur.temperature_2m);
    document.getElementById("heroUnit").textContent         = unitLabel();
    document.getElementById("heroDesc").textContent         = wmo.desc;
    document.getElementById("heroSeason").querySelector("span").textContent = `${season.icon} ${season.name}`;
    document.getElementById("heroHumidity").textContent     = cur.relative_humidity_2m + "%";
    document.getElementById("heroWind").textContent         = Math.round(cur.wind_speed_10m);
    document.getElementById("heroFeels").textContent        = fmt(cur.apparent_temperature) + unitLabel();
    document.getElementById("heroVis").textContent          = (cur.visibility / 1000).toFixed(1) + "km";
    document.getElementById("heroIcon").className           = wmo.icon + " hero-weather-icon";
    document.getElementById("heroDate").textContent         = new Date().toLocaleDateString("en-US", { weekday:"long", year:"numeric", month:"long", day:"numeric" });

    renderForecast(data.daily, lat);
  } catch(e) {
    console.error("Hero load error:", e);
  } finally {
    showLoading(false);
  }
}

function renderForecast(daily, lat) {
  const strip = document.getElementById("forecastStrip");
  strip.innerHTML = "";
  const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

  daily.time.forEach((dateStr, i) => {
    const d     = new Date(dateStr + "T12:00:00");
    const label = i === 0 ? "Today" : days[d.getDay()];
    const wmo   = WMO_MAP[daily.weather_code[i]] || WMO_MAP[0];
    const card  = document.createElement("div");
    card.className = `fc-card${i === 0 ? " today" : ""}`;
    card.innerHTML = `
      <div class="fc-day">${label}</div>
      <div class="fc-icon"><i class="${wmo.icon}" style="color:${iconColor(wmo.css)}"></i></div>
      <div class="fc-hi">${fmt(daily.temperature_2m_max[i])}${unitLabel()}</div>
      <div class="fc-lo">${fmt(daily.temperature_2m_min[i])}${unitLabel()}</div>
      <div class="fc-desc">${wmo.desc}</div>
    `;
    strip.appendChild(card);
  });
}

function iconColor(css) {
  return { sunny:"#FFD700", cloudy:"#B0C4DE", rain:"#74b9ff", snow:"#dfe6e9", foggy:"#b2bec3", storm:"#fd79a8" }[css] || "#fff";
}

async function loadWorldCards() {
  const grid = document.getElementById("countriesGrid");
  grid.innerHTML = "";

  WORLD_CITIES.forEach((c, idx) => {
    const card = document.createElement("div");
    card.className = "country-card";
    card.id = `cc-${idx}`;
    card.innerHTML = `
      <div class="country-card-bg" style="background:linear-gradient(135deg,#1a1a2e,#16213e);"></div>
      <div class="country-card-overlay"></div>
      <div class="cc-season-badge">Loading...</div>
      <div class="cc-pills">
        <div class="cc-pill"><i class="fas fa-tint"></i> --%</div>
        <div class="cc-pill"><i class="fas fa-wind"></i> -- km/h</div>
      </div>
      <div class="country-card-content">
        <div class="cc-flag">${c.flag}</div>
        <div class="cc-name">${c.city}</div>
        <div class="cc-temp">--${unitLabel()}</div>
        <div class="cc-desc">Fetching...</div>
      </div>
    `;
    card.addEventListener("click", () => loadHero(c.city, c.country, c.lat, c.lon));
    grid.appendChild(card);
  });

  await Promise.allSettled(
    WORLD_CITIES.map((c, idx) =>
      fetchWeather(c.lat, c.lon)
        .then(data => updateCountryCard(idx, c, data))
        .catch(() => {})
    )
  );
}

function updateCountryCard(idx, city, data) {
  const card = document.getElementById(`cc-${idx}`);
  if (!card) return;
  const cur    = data.current;
  const wmo    = WMO_MAP[cur.weather_code] || WMO_MAP[0];
  const season = getSeason(city.lat, new Date().getMonth() + 1);

  card.querySelector(".country-card-bg").style.backgroundImage = `url('${getBgImage(wmo.css, city.city)}')`;
  card.querySelector(".cc-season-badge").textContent           = `${season.icon} ${season.name}`;
  card.querySelector(".cc-temp").textContent                   = fmt(cur.temperature_2m) + unitLabel();
  card.querySelector(".cc-desc").textContent                   = wmo.desc;
  card.querySelectorAll(".cc-pill")[0].innerHTML = `<i class="fas fa-tint"></i> ${cur.relative_humidity_2m}%`;
  card.querySelectorAll(".cc-pill")[1].innerHTML = `<i class="fas fa-wind"></i> ${Math.round(cur.wind_speed_10m)} km/h`;
  card.dataset.tempC = cur.temperature_2m;
}

function setUnit(u) {
  currentUnit = u;
  document.getElementById("btnC").classList.toggle("active", u === "C");
  document.getElementById("btnF").classList.toggle("active", u === "F");

  if (heroData) {
    const cur = heroData.data.current;
    document.getElementById("heroTempVal").textContent = fmt(cur.temperature_2m);
    document.getElementById("heroUnit").textContent    = unitLabel();
    document.getElementById("heroFeels").textContent   = fmt(cur.apparent_temperature) + unitLabel();
    renderForecast(heroData.data.daily, heroData.lat);
  }

  document.querySelectorAll(".country-card[data-temp-c]").forEach(card => {
    card.querySelector(".cc-temp").textContent = fmt(parseFloat(card.dataset.tempC)) + unitLabel();
  });
}

function setupSearch() {
  const input       = document.getElementById("searchInput");
  const btn         = document.getElementById("searchBtn");
  const suggestions = document.getElementById("suggestions");
  let debounceTimer;

  input.addEventListener("input", () => {
    clearTimeout(debounceTimer);
    const q = input.value.trim();
    if (q.length < 2) { suggestions.style.display = "none"; return; }
    debounceTimer = setTimeout(() => doSuggest(q), 350);
  });

  input.addEventListener("keydown", e => { if (e.key === "Enter") doSearch(); });
  btn.addEventListener("click", doSearch);
  document.addEventListener("click", e => {
    if (!e.target.closest(".search-container")) suggestions.style.display = "none";
  });

  async function doSuggest(q) {
    try {
      const res   = await geocodeCity(q);
      const items = (res.results || []).slice(0, 6);
      if (!items.length) { suggestions.style.display = "none"; return; }
      suggestions.innerHTML = items.map(r => `
        <div class="suggestion-item" data-lat="${r.latitude}" data-lon="${r.longitude}" data-city="${r.name}" data-country="${r.country || ""}">
          <i class="fas fa-map-marker-alt"></i>
          <span>${r.name}${r.country ? ", " + r.country : ""}</span>
        </div>
      `).join("");
      suggestions.style.display = "block";
      suggestions.querySelectorAll(".suggestion-item").forEach(item => {
        item.addEventListener("click", () => {
          const { lat, lon, city, country } = item.dataset;
          input.value = `${city}, ${country}`;
          suggestions.style.display = "none";
          loadHero(city, country, parseFloat(lat), parseFloat(lon));
        });
      });
    } catch { suggestions.style.display = "none"; }
  }

  async function doSearch() {
    const q = input.value.trim();
    if (!q) return;
    try {
      const res = await geocodeCity(q);
      const r   = (res.results || [])[0];
      if (!r) { alert("Location not found. Try a different name."); return; }
      input.value = `${r.name}, ${r.country || ""}`;
      suggestions.style.display = "none";
      loadHero(r.name, r.country || "", r.latitude, r.longitude);
    } catch { alert("Search failed. Please try again."); }
  }
}

function showLoading(show) {
  document.getElementById("loadingOverlay").classList.toggle("hidden", !show);
}