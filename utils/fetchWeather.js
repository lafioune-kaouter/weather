const axios = require("axios");

// Alger : latitude 36.75, longitude 3.06
const OPEN_METEO = "https://api.open-meteo.com/v1/forecast?latitude=36.75&longitude=3.06&current=temperature_2m,relative_humidity_2m";
// API de secours si Open-Meteo refuse (erreur 429)
const MET_NORWAY = "https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=36.75&lon=3.06";

async function fetchWeather() {
  try {
    const { data } = await axios.get(OPEN_METEO, { timeout: 10000 });
    return {
      temperature: data.current.temperature_2m,
      humidity: data.current.relative_humidity_2m,
      timestamp: new Date() // heure de la mesure
    };
  } catch (err) {
    console.log("Open-Meteo indisponible, API de secours utilisée");
    const { data } = await axios.get(MET_NORWAY, {
      timeout: 10000,
      headers: { "User-Agent": "weather-usthb github.com/lafioune-kaouter/weather" }
    });
    const now = data.properties.timeseries[0].data.instant.details;
    return {
      temperature: now.air_temperature,
      humidity: now.relative_humidity,
      timestamp: new Date()
    };
  }
}

module.exports = fetchWeather;
