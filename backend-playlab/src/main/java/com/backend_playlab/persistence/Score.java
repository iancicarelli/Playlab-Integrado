package com.backend_playlab.persistence;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import java.time.Instant;

/** Mejor marca de un jugador en un juego. */
@Entity
public class Score {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Player player;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Game game;

    private long best;
    private Instant achievedAt;

    protected Score() {}

    public Player getPlayer() {
        return player;
    }

    public Game getGame() {
        return game;
    }

    public long getBest() {
        return best;
    }

    public Instant getAchievedAt() {
        return achievedAt;
    }
}
