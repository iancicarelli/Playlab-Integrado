package com.backend_playlab.controller;

import com.backend_playlab.service.ScoreService;
import com.backend_playlab.service.ScoreService.BestScore;
import com.backend_playlab.service.ScoreService.Profile;
import com.backend_playlab.service.ScoreService.Ranking;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ScoreController {

    public record ScoreRequest(
            @NotNull(message = "Falta el juego.") Long gameId,
            @NotNull(message = "Falta el puntaje.")
            @Min(value = 1, message = "El puntaje debe ser mayor que cero.") Long score) {}

    private final ScoreService scoreService;

    public ScoreController(ScoreService scoreService) {
        this.scoreService = scoreService;
    }

    @GetMapping("/scores/leaderboard")
    public Ranking leaderboard(@RequestParam Long gameId,
            @RequestParam(defaultValue = "15") @Min(1) @Max(50) int limit) {
        return scoreService.ranking(gameId, limit);
    }

    @PostMapping("/scores")
    public BestScore submit(@AuthenticationPrincipal Jwt jwt, @RequestBody @Valid ScoreRequest request) {
        return scoreService.submit(playerId(jwt), request.gameId(), request.score());
    }

    /** Siempre el perfil de quien tiene la sesión: nadie consulta el de otro. */
    @GetMapping("/profile")
    public Profile profile(@AuthenticationPrincipal Jwt jwt) {
        return scoreService.profile(playerId(jwt));
    }

    private static Long playerId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }
}
