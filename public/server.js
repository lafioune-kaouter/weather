require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const readingRoutes = require("./routes/readingRoutes");
const Reading = require("./models/Reading");
const fetchWeather = require("./utils/fetchWeather");

const app = express();
const PORT = process.env.PORT || 3000;
// En ligne : variable d'environnement MONGODB_URI (jamais le mot de passe dans le code)
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/WeatherDB";

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/api", readingRoutes);

async function fetchAndStore() {
  try {
    await Reading.create(await fetchWeather());
    console.log("Nouvelle mesure enregistrée");
  } catch (err) {
    console.error("Collecte échouée :", err.message);
  }
}

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log("MongoDB connecté");
    fetchAndStore(); // une mesure au démarrage
    setInterval(fetchAndStore, 60 * 60 * 1000); // puis chaque heure
    app.listen(PORT, () => console.log(`Serveur sur le port ${PORT}`));
  })
  .catch((err) => {
    console.error("Connexion MongoDB impossible :", err.message);
    process.exit(1);
  });
