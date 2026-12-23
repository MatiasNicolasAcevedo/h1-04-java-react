package io.justina.server.util;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.util.Assert;
import org.springframework.web.client.RestClient;

/** For hosts that stop an idle server: keeps it awake. Only exists where KEEP_ALIVE_ENABLED=true. */
@Component
@EnableScheduling
@ConditionalOnProperty(name = "app.keep-alive.enabled", havingValue = "true")
public class ServerWakeUpScheduler {

    private static final Logger logger = LoggerFactory.getLogger(ServerWakeUpScheduler.class);

    private final String healthUrl;

    private final RestClient restClient = RestClient.create();

    public ServerWakeUpScheduler(@Value("${app.keep-alive.url}") String serverUrl) {
        Assert.hasText(serverUrl, "KEEP_ALIVE_ENABLED=true needs KEEP_ALIVE_URL, the public URL of this server");
        this.healthUrl = serverUrl + "/v1/api/render/health";
    }

    @Scheduled(fixedRate = 840000) // 14 minutos en milisegundos
    public void keepServerAlive() {
        try {
            String result = restClient.get().uri(healthUrl).retrieve().body(String.class);
            logger.info("Health Check Result: {}", result);
        } catch (Exception e) {
            logger.warn("Error al realizar el Health Check: {}", e.getMessage());
        }
    }

}
