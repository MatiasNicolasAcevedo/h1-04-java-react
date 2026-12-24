package io.justina.server.services.impl;

import org.springframework.web.util.HtmlUtils;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.stream.Collectors;

/** The email that brings the first password of an account. It promises only what the app does today. */
final class WelcomeEmail {

    static final String SUBJECT = "Tu cuenta de Justina.io";

    static final List<String> FOR_PATIENTS = List.of(
            "Pedir, ver y cancelar tus turnos.",
            "Consultar tu tratamiento y tu medicación.",
            "Descargar tus estudios.",
            "Leer tu historia clínica.");

    static final List<String> FOR_DOCTORS = List.of(
            "Ver tu agenda y cambiar la fecha de un turno.",
            "Atender la consulta y guardar las notas en la historia clínica.",
            "Hacer recetas e indicar tratamientos.",
            "Cargar estudios en la ficha de tus pacientes.");

    private static final String BODY = """
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Tu cuenta de Justina.io</title>
                <style>
                    body { font-family: Arial, sans-serif; font-size: 16px; line-height: 1.5; color: #333333; background-color: #f9f9f9; margin: 0; }
                    .container { max-width: 600px; margin: 30px auto; background-color: #ffffff; padding: 20px; border-radius: 8px; }
                    .header { text-align: center; }
                    h1 { color: #6F4FA3; font-size: 24px; }
                    .account { background-color: #FCEADE; padding: 4px 16px; border-radius: 8px; }
                    a { color: #6F4FA3; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <img src="cid:logo" alt="Justina.io" style="width: 240px; max-width: 100%%; height: auto;">
                    </div>
                    <h1>¡Hola, %s!</h1>
                    <p>Ya tenés tu cuenta de Justina.io. Con ella podés:</p>
                    <ul>
            %s
                    </ul>
                    <div class="account">
                        <p><strong>Email:</strong> %s</p>
                        <p><strong>Contraseña:</strong> %s</p>
                    </div>
                    <p><a href="%s/login">Iniciar sesión</a> · <a href="%s/manual">Cómo se usa</a></p>
                    <p>Guardá la contraseña y no la compartas. Si la perdés o tenés dudas, hablá con quien administra Justina en tu institución.</p>
                </div>
            </body>
            </html>
            """;

    private WelcomeEmail() {
    }

    static String body(String name, List<String> features, String email, String password, String clientUrl) {
        String items = features.stream()
                .map(feature -> "            <li>" + feature + "</li>")
                .collect(Collectors.joining("\n"));
        return BODY.formatted(escape(name), items, escape(email), escape(password), clientUrl, clientUrl);
    }

    private static String escape(String text) {
        return HtmlUtils.htmlEscape(text, StandardCharsets.UTF_8.name());
    }
}
