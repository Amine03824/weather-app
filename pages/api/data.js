import config from "../../config.json";

export default async function handler(req, res) {
  // Je bloque les autres méthodes même si pas de risque de sécu, convetion pour que l'API soit RESTful
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }
  // Je récupère mes données de config.json
  const { cityName, countryCode, latitude, longitude } = config;

  try {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`,
    );
    const rawData = await response.json();
    // J'adapte la donnée pour qu'elle ressemble à ce que retournait l'API originale comme ça les composants savent toujours de quoi on parle
    const formattedData = {
      name: config.cityName || "Unkown",
      sys: {
        country: config.countryCode || "FR",
      },
      main: {
        temp: rawData.current_weather.temperature,
        feels_like: rawData.current_weather.temperature,
      },
      weather: [
        {
          description: "Ciel dégagé",
          icon: "01d",
        },
      ],
      // Je garde la réponse originale
      current_weather: rawData.current_weather,
    };
    console.log("current_weather");
    res.status(200).json(formattedData);
    // Si j'ai une erreur je la retourne
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching weather data" });
  }
}
