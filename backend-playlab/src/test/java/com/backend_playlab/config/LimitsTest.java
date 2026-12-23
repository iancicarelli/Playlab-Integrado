package com.backend_playlab.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;

class LimitsTest {

    private static class ManualClock extends Clock {
        Instant now = Instant.EPOCH;

        @Override
        public Instant instant() {
            return now;
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }
    }

    @Test
    void acceptsAgainWhenTheWindowEnds() {
        ManualClock clock = new ManualClock();
        RateLimiter limiter = new RateLimiter(clock, 2, Duration.ofMinutes(1));

        assertThat(limiter.register("a")).isZero();
        assertThat(limiter.register("a")).isZero();
        assertThat(limiter.register("a")).isBetween(60L, 61L);
        assertThat(limiter.register("b")).isZero();

        clock.now = clock.now.plusSeconds(60);
        assertThat(limiter.register("a")).isZero();
    }

    @Test
    void ipv6IsCountedByBlock() {
        assertThat(RequestLimitsFilter.clientKey("2001:db8:1:2::1"))
                .isEqualTo(RequestLimitsFilter.clientKey("2001:db8:1:2:ffff::9"))
                .isNotEqualTo(RequestLimitsFilter.clientKey("2001:db8:1:3::1"));
        assertThat(RequestLimitsFilter.clientKey("203.0.113.7")).isEqualTo("203.0.113.7");
    }

    @Test
    void weakKeysAreRejected() {
        for (String key : new String[] {"", "replace-with-base64-key", "Y2xhdmU="}) {
            assertThatThrownBy(() -> new PlaylabProperties.Jwt(key, Duration.ofDays(1)).secretKey())
                    .hasMessageContaining("openssl rand");
        }
    }
}
