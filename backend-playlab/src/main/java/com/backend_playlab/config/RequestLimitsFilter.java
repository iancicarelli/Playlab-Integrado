package com.backend_playlab.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.net.Inet6Address;
import java.net.InetAddress;
import java.net.UnknownHostException;
import java.time.Clock;
import java.time.Duration;
import java.util.HexFormat;
import java.util.Map;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.web.filter.OncePerRequestFilter;

/** Rechaza cuerpos demasiado grandes y demasiados intentos desde una misma IP. */
class RequestLimitsFilter extends OncePerRequestFilter {

    static final int MAX_BODY_BYTES = 4096;

    private final Map<String, RateLimiter> byPath;
    private final RateLimiter general;

    RequestLimitsFilter(Clock clock) {
        byPath = Map.of(
                "/auth/log-in", new RateLimiter(clock, 20, Duration.ofMinutes(15)),
                "/auth/sign-up", new RateLimiter(clock, 10, Duration.ofHours(1)),
                "/api/scores", new RateLimiter(clock, 60, Duration.ofMinutes(5)));
        general = new RateLimiter(clock, 300, Duration.ofMinutes(5));
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        // Sin Content-Length no se conoce el tamaño: los navegadores siempre lo envían
        boolean chunked = request.getHeader(HttpHeaders.TRANSFER_ENCODING) != null;
        if (chunked || request.getContentLengthLong() > MAX_BODY_BYTES) {
            Problems.write(response, HttpStatus.CONTENT_TOO_LARGE, "La solicitud es demasiado grande.");
            return;
        }

        RateLimiter limiter = byPath.getOrDefault(path(request), general);
        long wait = limiter.register(clientKey(request.getRemoteAddr()));
        if (wait > 0) {
            response.setHeader(HttpHeaders.RETRY_AFTER, String.valueOf(wait));
            Problems.write(response, HttpStatus.TOO_MANY_REQUESTS,
                    "Demasiados intentos. Espera unos minutos y vuelve a probar.");
            return;
        }
        chain.doFilter(request, response);
    }

    /** Ruta ya decodificada: `getRequestURI()` permitiría saltarse el límite con `/auth/log%2Din`. */
    private static String path(HttpServletRequest request) {
        String info = request.getPathInfo();
        return info == null ? request.getServletPath() : request.getServletPath() + info;
    }

    /** En IPv6 cada visitante dispone de un bloque /64 completo: se cuenta el bloque. */
    static String clientKey(String ip) {
        if (!ip.contains(":")) return ip;
        try {
            InetAddress address = InetAddress.getByName(ip);
            return address instanceof Inet6Address
                    ? HexFormat.of().formatHex(address.getAddress(), 0, 8)
                    : address.getHostAddress();
        } catch (UnknownHostException e) {
            return ip;
        }
    }
}
