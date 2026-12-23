package com.backend_playlab.service;

import com.backend_playlab.persistence.Game;
import com.backend_playlab.persistence.GameRepository;
import com.backend_playlab.persistence.Player;
import com.backend_playlab.persistence.PlayerRepository;
import com.backend_playlab.persistence.ScoreRepository;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import org.springframework.data.domain.Limit;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ScoreService {

    public record RankingEntry(String username, long score, Instant achievedAt) {}

    public record Ranking(Long gameId, List<RankingEntry> entries) {}

    public record BestScore(Long gameId, long score, Instant achievedAt) {}

    public record Profile(String username, List<BestScore> scores) {}

    private final ScoreRepository scores;
    private final GameRepository games;
    private final PlayerRepository players;
    private final Clock clock;

    public ScoreService(ScoreRepository scores, GameRepository games, PlayerRepository players, Clock clock) {
        this.scores = scores;
        this.games = games;
        this.players = players;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public Ranking ranking(Long gameId, int limit) {
        findGame(gameId);
        List<RankingEntry> entries = scores
                .findByGameIdOrderByBestDescAchievedAtAscIdAsc(gameId, Limit.of(limit))
                .stream()
                .map(s -> new RankingEntry(s.getPlayer().getUsername(), s.getBest(), s.getAchievedAt()))
                .toList();
        return new Ranking(gameId, entries);
    }

    /**
     * Con el aislamiento por defecto de MySQL, un envío simultáneo podría no ver la marca recién
     * guardada por el otro.
     *
     * @return la mejor marca del jugador después de guardar
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public BestScore submit(Long playerId, Long gameId, long points) {
        findPlayer(playerId);
        if (points > findGame(gameId).getMaxScore()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ese puntaje no es posible en este juego.");
        }
        scores.saveBest(playerId, gameId, points, clock.instant());
        var best = scores.findByPlayerIdAndGameId(playerId, gameId);
        return new BestScore(gameId, best.getBest(), best.getAchievedAt());
    }

    @Transactional(readOnly = true)
    public Profile profile(Long playerId) {
        List<BestScore> best = scores.findByPlayerIdOrderByGameId(playerId).stream()
                .map(s -> new BestScore(s.getGame().getId(), s.getBest(), s.getAchievedAt()))
                .toList();
        return new Profile(findPlayer(playerId).getUsername(), best);
    }

    private Game findGame(Long gameId) {
        return games.findById(gameId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ese juego no existe."));
    }

    /** Un token puede sobrevivir a su cuenta: en ese caso hay que volver a iniciar sesión. */
    private Player findPlayer(Long playerId) {
        return players.findById(playerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Inicia sesión para continuar."));
    }
}
