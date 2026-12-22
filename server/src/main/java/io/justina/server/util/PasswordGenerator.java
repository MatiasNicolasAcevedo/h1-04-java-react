package io.justina.server.util;

import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

/** Random passwords in the format LoginRequestDTO accepts. */
public final class PasswordGenerator {

    private static final int LENGTH = 16;

    // Without look-alikes (I, O, l, 0, 1): people may type the password by hand
    private static final String UPPERCASE = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    private static final String LOWERCASE = "abcdefghijkmnopqrstuvwxyz";
    private static final String DIGITS = "23456789";
    // Without '&', which the login also accepts: the password goes inside an HTML email
    private static final String SYMBOLS = "@$!%*?";
    private static final String ALL = UPPERCASE + LOWERCASE + DIGITS + SYMBOLS;

    private static final SecureRandom RANDOM = new SecureRandom();

    private PasswordGenerator() {
    }

    public static String generate() {
        List<Character> characters = new ArrayList<>(LENGTH);
        characters.add(randomFrom(UPPERCASE));
        characters.add(randomFrom(DIGITS));
        characters.add(randomFrom(SYMBOLS));
        while (characters.size() < LENGTH) {
            characters.add(randomFrom(ALL));
        }
        Collections.shuffle(characters, RANDOM);

        return characters.stream().map(String::valueOf).collect(Collectors.joining());
    }

    private static char randomFrom(String alphabet) {
        return alphabet.charAt(RANDOM.nextInt(alphabet.length()));
    }
}
