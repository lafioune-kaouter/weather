const axios = require("axios");

// Alger : latitude 36.75, longitude 3.06
const URL = "https://api.open-meteo.com/v1/forecast?latitude=36.75&longitude=3.06&current=temperature_2m,relative_humidity_2m";

async function fetchWeather() {
  const { data } = await axios.get(URL, { timeout: 10000 });
  return {
    temperature: data.current.temperature_2m,
    humidity: data.current.relative_humidity_2m,
    timestamp: new Date() // heure de la mesure
  };
}

module.exports = fetchWeather;
