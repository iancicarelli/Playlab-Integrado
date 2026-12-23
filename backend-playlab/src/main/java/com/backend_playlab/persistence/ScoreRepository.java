package com.backend_playlab.persistence;

import java.time.Instant;
import java.util.List;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.NativeQuery;

public interface ScoreRepository extends JpaRepository<Score, Long> {

    /** En un empate va primero quien lo logró antes. */
    @EntityGraph(attributePaths = "player")
    List<Score> findByGameIdOrderByBestDescAchievedAtAscIdAsc(Long gameId, Limit limit);

    List<Score> findByPlayerIdOrderByGameId(Long playerId);

    /**
     * Guarda el puntaje si supera la marca anterior. Es una sola sentencia para que dos envíos
     * simultáneos no se pisen. MySQL asigna en orden: la fecha se compara antes de cambiar la marca.
     */
    @Modifying
    @NativeQuery("""
            INSERT INTO score (player_id, game_id, best, achieved_at)
            VALUES (:playerId, :gameId, :points, :now)
            ON DUPLICATE KEY UPDATE
                achieved_at = IF(:points > best, :now, achieved_at),
                best = GREATEST(best, :points)
            """)
    void saveBest(Long playerId, Long gameId, long points, Instant now);

    Score findByPlayerIdAndGameId(Long playerId, Long gameId);
}
