package com.cryptcells.service;

import com.cryptcells.dto.BiomeResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Locale;

@Service
public class BiomeWeatherService {

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(2))
            .build();
    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Combina GPS (latitude/longitude) + Internet (Open-Meteo API) para gerar um Bioma dinamico no jogo.
     */
    public BiomeResponse resolveBiome(double lat, double lon) {
        BiomeResponse resp = new BiomeResponse();
        resp.setLatitude(lat);
        resp.setLongitude(lon);
        resp.setDamageMultiplier(1.0);
        resp.setSpeedMultiplier(1.0);
        resp.setXpMultiplier(1.0);
        resp.setCritBonus(0.0);

        try {
            String url = String.format(Locale.US,
                    "https://api.open-meteo.com/v1/forecast?latitude=%.4f&longitude=%.4f&current_weather=true",
                    lat, lon);
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(3))
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() == 200) {
                JsonNode root = objectMapper.readTree(response.body());
                JsonNode cw = root.path("current_weather");
                if (!cw.isMissingNode()) {
                    double temp = cw.path("temperature").asDouble(22.0);
                    int code = cw.path("weathercode").asInt(0);
                    resp.setTemperatureC(temp);
                    resp.setLiveWeatherFetched(true);

                    if (code >= 51) {
                        resp.setBiomeName("Esgotos Tempestuosos");
                        resp.setBuffCode("STORM");
                        resp.setBuffDescription("Chuva detectada no GPS: +15% Critico e +8% Velocidade");
                        resp.setCritBonus(15.0);
                        resp.setSpeedMultiplier(1.08);
                    } else if (temp >= 27.0) {
                        resp.setBiomeName("Forja Carmesim");
                        resp.setBuffCode("HEAT");
                        resp.setBuffDescription("Clima quente (" + Math.round(temp) + "C): +15% Dano de Espada");
                        resp.setDamageMultiplier(1.15);
                    } else if (temp <= 17.0) {
                        resp.setBiomeName("Cripta Glacial");
                        resp.setBuffCode("COLD");
                        resp.setBuffDescription("Clima frio (" + Math.round(temp) + "C): +20% XP de Celulas");
                        resp.setXpMultiplier(1.20);
                    } else {
                        resp.setBiomeName("Promenade Dourada");
                        resp.setBuffCode("CLEAR");
                        resp.setBuffDescription("Clima ameno (" + Math.round(temp) + "C): +10% Dano e +10% XP");
                        resp.setDamageMultiplier(1.10);
                        resp.setXpMultiplier(1.10);
                    }
                    return resp;
                }
            }
        } catch (Exception ignored) {
            // Fallback offline/sem internet externa
        }

        // Fallback baseado nas coordenadas GPS caso a API externa esteja indisponivel
        resp.setLiveWeatherFetched(false);
        int sector = Math.abs((int) Math.round((lat * 10 + lon * 10))) % 3;
        if (sector == 0) {
            resp.setBiomeName("Masmorra do Sul");
            resp.setBuffCode("GPS_FORCE");
            resp.setBuffDescription("Setor GPS Ativo: +12% Dano de Espada");
            resp.setDamageMultiplier(1.12);
        } else if (sector == 1) {
            resp.setBiomeName("Torre Magnetica");
            resp.setBuffCode("GPS_CRIT");
            resp.setBuffDescription("Setor GPS Ativo: +12% Chance de Critico");
            resp.setCritBonus(12.0);
        } else {
            resp.setBiomeName("Catacumbas do Horizonte");
            resp.setBuffCode("GPS_XP");
            resp.setBuffDescription("Setor GPS Ativo: +15% Ganho de XP");
            resp.setXpMultiplier(1.15);
        }
        return resp;
    }
}
