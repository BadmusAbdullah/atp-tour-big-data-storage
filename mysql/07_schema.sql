-- Anexo G: esquema da base de dados final
DROP DATABASE IF EXISTS atp;
CREATE DATABASE atp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE atp;

CREATE TABLE country (
  code CHAR(2) NOT NULL PRIMARY KEY,
  name VARCHAR(60) NOT NULL
);

CREATE TABLE player (
  player_id    INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  mongo_key    VARCHAR(80) COLLATE utf8mb4_bin NOT NULL UNIQUE,
  atp_code     VARCHAR(10) NULL UNIQUE,
  name         VARCHAR(60) NOT NULL,
  born         VARCHAR(100) NULL,
  height_cm    TINYINT UNSIGNED NULL,
  hand         ENUM('Right','Left','Ambidextrous') NULL,
  backhand     ENUM('One-Handed','Two-Handed') NULL,
  top500       BOOLEAN NOT NULL,
  country_code CHAR(2) NULL,
  FOREIGN KEY (country_code) REFERENCES country(code),
  CONSTRAINT chk_player_height CHECK (height_cm BETWEEN 150 AND 220)
);

CREATE TABLE tournament (
  tournament_id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(80) NOT NULL,
  start_date    DATE NOT NULL,
  end_date      DATE NULL,
  location      VARCHAR(100) NULL,
  ground        ENUM('Hard','Clay','Grass','Carpet') NULL,
  grand_slam    BOOLEAN NOT NULL,
  country_code  CHAR(2) NULL,
  FOREIGN KEY (country_code) REFERENCES country(code),
  UNIQUE (name, start_date, location),
  CONSTRAINT chk_tournament_dates CHECK (end_date >= start_date)
);

CREATE TABLE `match` (
  match_id      INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  tournament_id INT UNSIGNED NOT NULL,
  round         VARCHAR(30) NOT NULL,
  winner_id     INT UNSIGNED NOT NULL,
  loser_id      INT UNSIGNED NOT NULL,
  score         VARCHAR(60) NULL,
  walkover      BOOLEAN NOT NULL,
  FOREIGN KEY (tournament_id) REFERENCES tournament(tournament_id),
  FOREIGN KEY (winner_id) REFERENCES player(player_id),
  FOREIGN KEY (loser_id) REFERENCES player(player_id),
  UNIQUE (tournament_id, round, winner_id, loser_id),
  CONSTRAINT chk_match_players CHECK (winner_id <> loser_id)
);