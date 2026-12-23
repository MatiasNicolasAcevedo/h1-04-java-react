package io.justina.server.util;

import com.sun.net.httpserver.HttpServer;
import io.justina.server.IntegrationTest;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.TestPropertySource;

import java.io.IOException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@IntegrationTest
class ServerWakeUpSchedulerIT {

    @Test
    void scheduler_doesNotExist_byDefault(@Autowired ObjectProvider<ServerWakeUpScheduler> scheduler) {
        assertThat(scheduler.getIfAvailable()).isNull();
    }

    @Test
    void scheduler_explainsWhatIsMissing_whenItHasNoUrl() {
        assertThatThrownBy(() -> new ServerWakeUpScheduler(""))
                .hasMessageContaining("KEEP_ALIVE_URL");
    }

    /** Pings a server of its own. */
    @Nested
    @TestPropertySource(properties = "app.keep-alive.enabled=true")
    class WhenEnabled {

        private static final BlockingQueue<String> PINGS = new LinkedBlockingQueue<>();
        private static HttpServer target;

        @DynamicPropertySource
        static void pingALocalServer(DynamicPropertyRegistry registry) throws IOException {
            target = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
            target.createContext("/", exchange -> {
                PINGS.add(exchange.getRequestURI().getPath());
                exchange.sendResponseHeaders(204, -1);
                exchange.close();
            });
            target.start();
            registry.add("app.keep-alive.url", () -> "http://localhost:" + target.getAddress().getPort());
        }

        @AfterAll
        static void stopLocalServer() {
            target.stop(0);
        }

        @Test
        void scheduler_pingsTheHealthEndpointOfTheConfiguredUrl(
                @Autowired ObjectProvider<ServerWakeUpScheduler> scheduler) throws InterruptedException {
            assertThat(scheduler.getIfAvailable()).isNotNull();
            assertThat(PINGS.poll(10, TimeUnit.SECONDS)).isEqualTo("/v1/api/render/health");
        }
    }
}
