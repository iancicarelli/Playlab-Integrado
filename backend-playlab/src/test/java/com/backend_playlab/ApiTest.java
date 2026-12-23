package com.backend_playlab;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.backend_playlab.persistence.PlayerRepository;
import com.jayway.jsonpath.JsonPath;
import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.IntStream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.mysql.MySQLContainer;

/** Recorre la API completa contra un MySQL real, el mismo de producción. Necesita Docker. */
@SpringBootTest(properties = {
    "spring.config.import=", // el .env del equipo no debe influir
    "playlab.jwt.key=cHJ1ZWJhcy1wcnVlYmFzLXBydWViYXMtcHJ1ZWJhcy0xMjM0",
    "playlab.jwt.duration=1h",
    "playlab.cors.origins=https://playlab.test",
})
@AutoConfigureMockMvc
@Testcontainers
class ApiTest {

    @Container
    @ServiceConnection
    static final MySQLContainer mysql = new MySQLContainer("mysql:8.4");

    private static final AtomicInteger lastIp = new AtomicInteger();
    private static final String PASSWORD = "clave-segura";
    private static final int DINO = 1;

    @Autowired MockMvc mvc;
    @Autowired PlayerRepository players;
    @Autowired JwtEncoder jwtEncoder;

    private String ip;

    // Cada prueba usa su propia IP: los límites de intentos no se cruzan
    @BeforeEach
    void clean() {
        players.deleteAll();
        ip = "10.0.0." + lastIp.incrementAndGet();
    }

    private ResultActions send(MockHttpServletRequestBuilder request) throws Exception {
        return mvc.perform(request.with(r -> {
            r.setRemoteAddr(ip);
            return r;
        }));
    }

    private ResultActions postJson(String path, String token, String body) throws Exception {
        MockHttpServletRequestBuilder request = post(path).contentType(MediaType.APPLICATION_JSON).content(body);
        if (token != null) request.header("Authorization", "Bearer " + token);
        return send(request);
    }

    private ResultActions auth(String action, String username, String password) throws Exception {
        return postJson("/auth/" + action, null,
                "{\"username\":\"%s\",\"password\":\"%s\"}".formatted(username, password));
    }

    private String signUp(String username) throws Exception {
        return JsonPath.read(auth("sign-up", username, PASSWORD).andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString(), "$.token");
    }

    private ResultActions score(String token, int gameId, long points) throws Exception {
        return postJson("/api/scores", token, "{\"gameId\":%d,\"score\":%d}".formatted(gameId, points));
    }

    private ResultActions ranking(String query) throws Exception {
        return send(get("/api/scores/leaderboard?" + query));
    }

    private ResultActions profile(String token) throws Exception {
        return send(get("/api/profile").header("Authorization", "Bearer " + token));
    }

    // --- Cuentas ---

    @Test
    void signUpAndLogInGiveAWorkingToken() throws Exception {
        profile(signUp("Ana")).andExpect(status().isOk()).andExpect(jsonPath("$.username").value("Ana"));
        // El nombre no distingue mayúsculas, pero se muestra como se registró
        auth("log-in", "ana", PASSWORD).andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("Ana"))
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.expiresAt").isNotEmpty());
    }

    @Test
    void passwordIsStoredHashed() throws Exception {
        signUp("ana");
        assertThat(players.findByUsername("ana").orElseThrow().getPasswordHash()).startsWith("$2");
    }

    @Test
    void usernameIsUnique() throws Exception {
        signUp("ana");
        auth("sign-up", "ANA", "otra-clave-1").andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Ese nombre de usuario ya existe."));
        auth("log-in", "ana", PASSWORD).andExpect(status().isOk());
    }

    @ParameterizedTest
    @CsvSource({"ana,incorrecta", "nadie,clave-segura"})
    void wrongCredentialsGiveTheSame401(String username, String password) throws Exception {
        signUp("ana");
        auth("log-in", username, password).andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("Usuario o contraseña incorrectos."));
    }

    @ParameterizedTest
    @ValueSource(strings = {"ab", "nombre con espacios", "<script>", "ñandú", "veintiun_caracteres_x"})
    void rejectsInvalidUsernames(String username) throws Exception {
        auth("sign-up", username, PASSWORD).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.username").isNotEmpty());
    }

    @Test
    void rejectsPasswordsThatAreTooShortOrTooLong() throws Exception {
        auth("sign-up", "ana", "1234567").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.password").isNotEmpty());
        auth("sign-up", "ana", "a".repeat(73)).andExpect(status().isBadRequest());
        auth("sign-up", "ana", "ñ".repeat(40)).andExpect(status().isBadRequest()); // 80 bytes
        auth("log-in", "ana", "ñ".repeat(40)).andExpect(status().isUnauthorized());
        auth("sign-up", "ana", "ñ".repeat(36)).andExpect(status().isCreated());
        auth("log-in", "ana", "ñ".repeat(36)).andExpect(status().isOk());
    }

    @Test
    void privateRoutesNeedAValidToken() throws Exception {
        send(get("/api/profile")).andExpect(status().isUnauthorized()).andExpect(jsonPath("$.detail").isNotEmpty());
        profile("inventado").andExpect(status().isUnauthorized());
        score(null, DINO, 5).andExpect(status().isUnauthorized());

        signUp("ana");
        String id = players.findByUsername("ana").orElseThrow().getId().toString();
        profile(token(id, Instant.now().minus(Duration.ofHours(2)))).andExpect(status().isUnauthorized());
        profile(token(id, Instant.now())).andExpect(status().isOk());
    }

    @Test
    void aTokenDoesNotOutliveItsAccount() throws Exception {
        String token = signUp("ana");
        players.deleteAll();
        profile(token).andExpect(status().isUnauthorized());
        score(token, DINO, 5).andExpect(status().isUnauthorized());
    }

    private String token(String subject, Instant issuedAt) {
        JwtClaimsSet claims = JwtClaimsSet.builder().subject(subject).issuedAt(issuedAt)
                .expiresAt(issuedAt.plus(Duration.ofHours(1))).build();
        return jwtEncoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
                .getTokenValue();
    }

    // --- Puntajes y ranking ---

    @Test
    void rankingIsPublicAndEmptyAtFirst() throws Exception {
        ranking("gameId=1").andExpect(status().isOk()).andExpect(jsonPath("$.entries", hasSize(0)));
        ranking("gameId=99").andExpect(status().isNotFound());
    }

    @Test
    void rankingHasTheBestScoreOfEachPlayer() throws Exception {
        String ana = signUp("ana");
        String beto = signUp("beto");
        String caro = signUp("caro");
        score(ana, DINO, 30).andExpect(status().isOk()).andExpect(jsonPath("$.score").value(30));
        score(ana, DINO, 10).andExpect(jsonPath("$.score").value(30));
        score(beto, DINO, 50);
        score(caro, DINO, 5);
        score(caro, DINO, 30); // empata con ana, que lo logró antes
        score(ana, DINO, 30); // repetir la marca no cambia su fecha
        score(ana, 2, 900);

        ranking("gameId=1").andExpect(jsonPath("$.entries[*].username", contains("beto", "ana", "caro")))
                .andExpect(jsonPath("$.entries[*].score", contains(50, 30, 30)));
        ranking("gameId=1&limit=1").andExpect(jsonPath("$.entries", hasSize(1)));
        profile(ana).andExpect(jsonPath("$.scores[*].gameId", contains(1, 2)))
                .andExpect(jsonPath("$.scores[*].score", contains(30, 900)));
    }

    @Test
    void simultaneousScoresKeepTheBest() throws Exception {
        String ana = signUp("ana");
        CompletableFuture.allOf(IntStream.rangeClosed(1, 20)
                .mapToObj(points -> CompletableFuture.runAsync(() -> {
                    try {
                        score(ana, DINO, points).andExpect(status().isOk());
                    } catch (Exception e) {
                        throw new IllegalStateException(e);
                    }
                }))
                .toArray(CompletableFuture[]::new)).join();
        profile(ana).andExpect(jsonPath("$.scores[*].score", contains(20)));
    }

    @ParameterizedTest
    @CsvSource({"1,5000,200", "1,5001,400", "3,101,400", "1,0,400", "1,-5,400", "99,5,404"})
    void rejectsImpossibleScores(int gameId, long points, int expected) throws Exception {
        score(signUp("ana"), gameId, points).andExpect(status().is(expected));
    }

    @ParameterizedTest
    @ValueSource(strings = {"{", "{}", "{\"gameId\":\"x\",\"score\":1}"})
    void badRequestsAreNotServerErrors(String body) throws Exception {
        postJson("/api/scores", signUp("ana"), body).andExpect(status().isBadRequest());
    }

    @Test
    void badParametersAreNotServerErrors() throws Exception {
        ranking("").andExpect(status().isBadRequest());
        ranking("gameId=x").andExpect(status().isBadRequest());
        ranking("gameId=1&limit=5000").andExpect(status().isBadRequest());
        send(get("/no-existe").header("Authorization", "Bearer " + signUp("ana"))).andExpect(status().isNotFound());
    }

    // --- Protección ---

    @Test
    void limitsLogInAttemptsPerIp() throws Exception {
        for (int i = 0; i < 20; i++) auth("log-in", "ana", "incorrecta").andExpect(status().isUnauthorized());
        postLogInFrom("https://playlab.test").andExpect(status().isTooManyRequests())
                .andExpect(header().exists("Retry-After"))
                .andExpect(header().string("Access-Control-Allow-Origin", "https://playlab.test"));
        ranking("gameId=1").andExpect(status().isOk());

        ip = "10.0.1.1";
        auth("log-in", "ana", "incorrecta").andExpect(status().isUnauthorized());
    }

    private ResultActions postLogInFrom(String origin) throws Exception {
        return send(post("/auth/log-in").header("Origin", origin).contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"ana\",\"password\":\"incorrecta\"}"));
    }

    @Test
    void corsOnlyAllowsTheSite() throws Exception {
        for (String[] test : new String[][] {{"https://playlab.test", "200"}, {"https://otro.test", "403"}}) {
            send(options("/api/scores").header("Origin", test[0])
                    .header("Access-Control-Request-Method", "POST")
                    .header("Access-Control-Request-Headers", "authorization,content-type"))
                    .andExpect(status().is(Integer.parseInt(test[1])));
        }
    }

    @Test
    void rejectsLargeBodies() throws Exception {
        auth("log-in", "ana", "a".repeat(5000)).andExpect(status().isContentTooLarge());
    }
}
