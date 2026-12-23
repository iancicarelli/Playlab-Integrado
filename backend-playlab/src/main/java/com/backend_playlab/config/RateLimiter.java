package com.backend_playlab.config;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Cuenta solicitudes por clave en ventanas fijas. Vive en memoria: basta para una sola instancia y se
 * reinicia con ella.
 */
class RateLimiter {

    private static final int CLEANUP_SIZE = 10_000;

    private record Window(Instant end, int count) {}

    private final Map<String, Window> windows = new ConcurrentHashMap<>();
    private final Clock clock;
    private final int limit;
    private final Duration duration;

    RateLimiter(Clock clock, int limit, Duration duration) {
        this.clock = clock;
        this.limit = limit;
        this.duration = duration;
    }

    /** @return segundos que faltan para volver a intentar, o 0 si la solicitud se acepta */
    long register(String key) {
        Instant now = clock.instant();
        if (windows.size() > CLEANUP_SIZE) {
            windows.values().removeIf(window -> !window.end().isAfter(now));
        }
        Window window = windows.compute(key, (k, current) ->
                current == null || !current.end().isAfter(now)
                        ? new Window(now.plus(duration), 1)
                        : new Window(current.end(), Math.min(current.count() + 1, limit + 1)));
        return window.count() <= limit ? 0 : Duration.between(now, window.end()).toSeconds() + 1;
    }
}
