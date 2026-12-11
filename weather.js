// ===== Trailhead Weather - script.js =====
// This file gets weather data from Open-Meteo and shows it on the page.

// ----- Variables that remember things -----
let currentOption = "temp";  // which forecast option is selected
let dailyData = null;        // the 14-day forecast (empty until we search)

// ----- Find the parts of the page we need to change -----
const cityInput = document.getElementById("cityInput");
const messageText = document.getElementById("message");
const currentSection = document.getElementById("currentSection");
const forecastSection = document.getElementById("forecastSection");
const forecastGrid = document.getElementById("forecastGrid");
const forecastSummary = document.getElementById("forecastSummary");


// ----- Turn a weather code (a number) into words and an emoji -----
function getWeatherInfo(code) {
  if (code === 0) {
    return { text: "Clear sky", icon: "☀️" };
  } else if (code === 1 || code === 2) {
    return { text: "Partly cloudy", icon: "🌤️" };
  } else if (code === 3) {
    return { text: "Overcast", icon: "☁️" };
  } else if (code === 45 || code === 48) {
    return { text: "Foggy", icon: "🌫️" };
  } else if (code >= 51 && code <= 57) {
    return { text: "Drizzle", icon: "🌦️" };
  } else if (code >= 61 && code <= 67) {
    return { text: "Rain", icon: "🌧️" };
  } else if (code >= 71 && code <= 77) {
    return { text: "Snow", icon: "❄️" };
  } else if (code >= 80 && code <= 82) {
    return { text: "Rain showers", icon: "🌧️" };
  } else if (code === 85 || code === 86) {
    return { text: "Snow showers", icon: "🌨️" };
  } else if (code >= 95) {
    return { text: "Thunderstorm", icon: "⛈️" };
  } else {
    return { text: "Unknown", icon: "❓" };
  }
}


// ----- Turn "2026-12-09" into "Wed, Dec 9" -----
function formatDate(dateString) {
  // Adding the time makes the date use our own time zone
  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric"
  });
}


// ----- Runs when the person presses a key in the search box -----
function checkEnter(event) {
  if (event.key === "Enter") {
    searchCity();
  }
}


// ----- Main function: search for a city and get its weather -----
async function searchCity() {
  const cityName = cityInput.value.trim();

  // Make sure something was typed
  if (cityName === "") {
    messageText.textContent = "Please type a city name.";
    return;
  }

  messageText.textContent = "Loading...";

  // try/catch lets us show a friendly message if something breaks
  try {
    // STEP 1: Turn the city name into latitude and longitude
    const geoUrl =
      "https://geocoding-api.open-meteo.com/v1/search?name=" +
      encodeURIComponent(cityName) +
      "&count=1";

    const geoResponse = await fetch(geoUrl);
    const geoData = await geoResponse.json();

    // If no city was found, stop here
    if (!geoData.results) {
      messageText.textContent = "City not found. Try another name.";
      return;
    }

    const place = geoData.results[0];

    // STEP 2: Ask for the weather at that latitude and longitude
    const weatherUrl =
      "https://api.open-meteo.com/v1/forecast" +
      "?latitude=" + place.latitude +
      "&longitude=" + place.longitude +
      "&current=temperature_2m,relative_humidity_2m,precipitation,snowfall,wind_speed_10m,weather_code" +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,snowfall_sum,wind_speed_10m_max" +
      "&temperature_unit=fahrenheit" +
      "&wind_speed_unit=mph" +
      "&precipitation_unit=inch" +
      "&timezone=auto" +
      "&forecast_days=14";

    const weatherResponse = await fetch(weatherUrl);

    if (!weatherResponse.ok) {
      messageText.textContent = "Could not get the weather. Try again.";
      return;
    }

    const weatherData = await weatherResponse.json();

    // STEP 3: Save the forecast and show everything
    dailyData = weatherData.daily;
    showCurrentWeather(place, weatherData.current);
    showForecast();
    messageText.textContent = "";

  } catch (error) {
    messageText.textContent = "Something went wrong. Check your internet connection.";
  }
}


// ----- Show the weather right now -----
function showCurrentWeather(place, current) {
  const info = getWeatherInfo(current.weather_code);

  // Build a name like "Bozeman, Montana"
  let placeName = place.name;
  if (place.admin1) {
    placeName = placeName + ", " + place.admin1;
  }

  document.getElementById("cityName").textContent = placeName;
  document.getElementById("currentIcon").textContent = info.icon;
  document.getElementById("currentTemp").textContent = Math.round(current.temperature_2m) + "°F";
  document.getElementById("currentText").textContent = info.text;
  document.getElementById("currentWind").textContent = Math.round(current.wind_speed_10m) + " mph";
  document.getElementById("currentRain").textContent = current.precipitation.toFixed(2) + " in";
  document.getElementById("currentSnow").textContent = current.snowfall.toFixed(2) + " in";
  document.getElementById("currentHumidity").textContent = current.relative_humidity_2m + "%";

  // Un-hide the section
  currentSection.classList.remove("hidden");
}


// ----- Show the 14 day cards for the selected option -----
function showForecast() {
  // Clear out the old cards first
  forecastGrid.innerHTML = "";

  // These keep running totals for the summary line
  let totalRain = 0;
  let totalSnow = 0;
  let windiestSpeed = 0;
  let windiestDay = "";

  // Loop through each of the 14 days
  for (let i = 0; i < dailyData.time.length; i++) {
    const info = getWeatherInfo(dailyData.weather_code[i]);

    // Day name: say "Today" for the first card
    let dayName = formatDate(dailyData.time[i]);
    if (i === 0) {
      dayName = "Today";
    }

    // Get this day's numbers
    const high = dailyData.temperature_2m_max[i];
    const low = dailyData.temperature_2m_min[i];
    const rain = dailyData.precipitation_sum[i];
    const chance = dailyData.precipitation_probability_max[i];
    const snow = dailyData.snowfall_sum[i];
    const wind = dailyData.wind_speed_10m_max[i];

    // Add to the totals
    totalRain = totalRain + rain;
    totalSnow = totalSnow + snow;
    if (wind > windiestSpeed) {
      windiestSpeed = wind;
      windiestDay = dayName;
    }

    // Decide what to show on the card
    let mainText = "";
    let smallText = "";
    let highlight = false;

    if (currentOption === "temp") {
      mainText = Math.round(high) + "°";
      smallText = "Low " + Math.round(low) + "°";

    } else if (currentOption === "rain") {
      mainText = rain.toFixed(2) + " in";
      if (chance === null) {
        smallText = "Chance not available";
      } else {
        smallText = chance + "% chance";
      }
      if (rain >= 0.1) {
        highlight = true;
      }

    } else if (currentOption === "snow") {
      mainText = snow.toFixed(1) + " in";
      smallText = info.text;
      if (snow > 0) {
        highlight = true;
      }

    } else if (currentOption === "wind") {
      mainText = Math.round(wind) + " mph";
      smallText = "Top wind";
      if (wind >= 20) {
        highlight = true;
      }
    }

    // Pick the CSS class for the card
    let cardClass = "day-card";
    if (highlight) {
      cardClass = "day-card highlight";
    }

    // Add the card to the page
    forecastGrid.innerHTML += `
      <div class="${cardClass}">
        <p class="day-name">${dayName}</p>
        <p class="day-icon">${info.icon}</p>
        <p class="day-main">${mainText}</p>
        <p class="day-small">${smallText}</p>
      </div>
    `;
  }

  // Write the summary line above the cards
  if (currentOption === "temp") {
    forecastSummary.textContent = "";
  } else if (currentOption === "rain") {
    forecastSummary.textContent = "Total precipitation over 14 days: " + totalRain.toFixed(2) + " in";
  } else if (currentOption === "snow") {
    forecastSummary.textContent = "Total snowfall over 14 days: " + totalSnow.toFixed(1) + " in";
  } else if (currentOption === "wind") {
    forecastSummary.textContent = "Windiest day: " + windiestDay + " (" + Math.round(windiestSpeed) + " mph)";
  }

  // Un-hide the section
  forecastSection.classList.remove("hidden");
}


// ----- Runs when a button (Temperature, Precipitation, Snow, Wind) is clicked -----
function changeOption(option) {
  currentOption = option;

  // Take the "active" look off all four buttons
  const buttons = document.getElementsByClassName("option-button");
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].classList.remove("active");
  }

  // Put the "active" look on the button that was clicked
  document.getElementById("btn-" + option).classList.add("active");

  // Redraw the cards (only if we already have data)
  if (dailyData !== null) {
    showForecast();
  }
}


// ----- When the page first opens, load a starting city -----
cityInput.value = "Santa Clarita";
searchCity();
