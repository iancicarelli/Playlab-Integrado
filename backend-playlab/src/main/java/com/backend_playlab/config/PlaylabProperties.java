package com.backend_playlab.config;

import java.time.Duration;
import java.util.Base64;
import java.util.List;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("playlab")
public record PlaylabProperties(Jwt jwt, Cors cors) {

    public record Jwt(String key, Duration duration) {

        /** Falla al arrancar si la clave es débil o quedó el valor de ejemplo. */
        public SecretKey secretKey() {
            byte[] bytes;
            try {
                bytes = Base64.getDecoder().decode(key.trim());
            } catch (IllegalArgumentException e) {
                bytes = new byte[0];
            }
            if (bytes.length < 32) {
                throw new IllegalStateException(
                        "JWT_PRIVATE_KEY debe tener 32 bytes en Base64. Genérala con: openssl rand -base64 32");
            }
            return new SecretKeySpec(bytes, "HmacSHA256");
        }
    }

    public record Cors(List<String> origins) {}
}
