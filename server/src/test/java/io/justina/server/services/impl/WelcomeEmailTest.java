package io.justina.server.services.impl;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class WelcomeEmailTest {

    @Test
    void body_bringsTheAccountAndTheLinksOfTheApp() {
        String body = WelcomeEmail.body("Ana Núñez", WelcomeEmail.FOR_PATIENTS, "ana@example.com", "Ab2%cdef", "https://app.test");

        assertThat(body)
                .contains("¡Hola, Ana Núñez!", "ana@example.com", "Contraseña:</strong> Ab2%cdef</p>")
                .contains("href=\"https://app.test/login\"", "href=\"https://app.test/manual\"")
                .contains("<li>Descargar tus estudios.</li>")
                .contains("max-width: 100%;")
                .doesNotContain("Hacer recetas");
    }

    @Test
    void body_showsTheNameAsText_evenIfItLooksLikeHtml() {
        String body = WelcomeEmail.body("<b>Ana</b>", WelcomeEmail.FOR_DOCTORS, "ana@example.com", "Ab2%cdef", "https://app.test");

        assertThat(body).contains("&lt;b&gt;Ana&lt;/b&gt;", "Hacer recetas").doesNotContain("<b>Ana</b>");
    }
}
