package com.backend_playlab.service;

import com.backend_playlab.config.PlaylabProperties;
import com.backend_playlab.persistence.Player;
import com.backend_playlab.persistence.PlayerRepository;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Instant;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private static final int BCRYPT_MAX_BYTES = 72;

    public record Session(String username, String token, Instant expiresAt) {}

    private final PlayerRepository players;
    private final PasswordEncoder passwordEncoder;
    private final JwtEncoder jwtEncoder;
    private final PlaylabProperties properties;
    private final Clock clock;
    private final String unusedHash;

    public AuthService(PlayerRepository players, PasswordEncoder passwordEncoder, JwtEncoder jwtEncoder,
            PlaylabProperties properties, Clock clock) {
        this.players = players;
        this.passwordEncoder = passwordEncoder;
        this.jwtEncoder = jwtEncoder;
        this.properties = properties;
        this.clock = clock;
        this.unusedHash = passwordEncoder.encode("sin usuario");
    }

    public Session signUp(String username, String password) {
        if (tooLong(password)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La contraseña es demasiado larga.");
        }
        try {
            // La restricción de la tabla decide: revisar antes dejaría pasar dos registros simultáneos
            return createSession(players.save(
                    new Player(username, passwordEncoder.encode(password), clock.instant())));
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ese nombre de usuario ya existe.");
        }
    }

    public Session logIn(String username, String password) {
        Player player = players.findByUsername(username).orElse(null);
        // Sin usuario también se compara, para que la demora no revele qué nombres existen
        String hash = player == null ? unusedHash : player.getPasswordHash();
        boolean matches = !tooLong(password) && passwordEncoder.matches(password, hash);
        if (player == null || !matches) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario o contraseña incorrectos.");
        }
        return createSession(player);
    }

    private Session createSession(Player player) {
        Instant now = clock.instant();
        Instant expiresAt = now.plus(properties.jwt().duration());
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .subject(player.getId().toString())
                .issuedAt(now)
                .expiresAt(expiresAt)
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        return new Session(player.getUsername(), token, expiresAt);
    }

    private static boolean tooLong(String password) {
        return password.getBytes(StandardCharsets.UTF_8).length > BCRYPT_MAX_BYTES;
    }
}
