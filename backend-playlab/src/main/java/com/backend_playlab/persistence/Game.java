package com.backend_playlab.persistence;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
public class Game {

    @Id
    private Long id;

    private String name;
    private String code;
    private long maxScore;

    protected Game() {}

    public Long getId() {
        return id;
    }

    public long getMaxScore() {
        return maxScore;
    }
}
