-- Anexo H: carregar os CSV exportados do MongoDB
USE atp;

LOAD DATA LOCAL INFILE 'csv/countries.csv' INTO TABLE country CHARACTER SET utf8mb4
FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' IGNORE 1 LINES
(code, name);

LOAD DATA LOCAL INFILE 'csv/players.csv' INTO TABLE player CHARACTER SET utf8mb4
FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' IGNORE 1 LINES
(@key, @name, @born, @height, @hand, @backhand, @top, @country)
SET mongo_key = @key, name = @name, born = NULLIF(@born, ''), height_cm = NULLIF(@height, ''),
    hand = NULLIF(@hand, ''), backhand = NULLIF(@backhand, ''), top500 = (@top = 'true'),
    atp_code = IF(@top = 'true', @key, NULL), country_code = NULLIF(@country, '');

LOAD DATA LOCAL INFILE 'csv/tournaments.csv' INTO TABLE tournament CHARACTER SET utf8mb4
FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' IGNORE 1 LINES
(@name, @start, @end, @loc, @ground, @gs, @country)
SET name = @name, start_date = LEFT(@start, 10), end_date = NULLIF(LEFT(@end, 10), ''),
    location = NULLIF(@loc, ''), ground = NULLIF(@ground, ''), grand_slam = (@gs = 'true'),
    country_code = NULLIF(@country, '');

-- os jogos entram primeiro numa tabela auxiliar, porque no CSV vêm com nomes/códigos e não com os ids
CREATE TABLE stg_match (
  tournament VARCHAR(80), start_date DATE, location VARCHAR(100), round VARCHAR(30),
  winner_key VARCHAR(80) COLLATE utf8mb4_bin, loser_key VARCHAR(80) COLLATE utf8mb4_bin,
  score VARCHAR(60), walkover BOOLEAN
);
LOAD DATA LOCAL INFILE 'csv/matches.csv' INTO TABLE stg_match CHARACTER SET utf8mb4
FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' IGNORE 1 LINES
(@t, @start, @loc, @round, @w, @l, @score, @wo)
SET tournament = @t, start_date = LEFT(@start, 10), location = NULLIF(@loc, ''), round = @round,
    winner_key = @w, loser_key = @l, score = NULLIF(@score, ''), walkover = (@wo = 'true');

INSERT INTO `match` (tournament_id, round, winner_id, loser_id, score, walkover)
SELECT t.tournament_id, s.round, w.player_id, l.player_id, s.score, s.walkover
FROM stg_match s
JOIN tournament t ON t.name = s.tournament AND t.start_date = s.start_date AND t.location <=> s.location
JOIN player w ON w.mongo_key = s.winner_key
JOIN player l ON l.mongo_key = s.loser_key;

-- limpeza: a tabela auxiliar e a coluna mongo_key já não são precisas
DROP TABLE stg_match;
ALTER TABLE player DROP COLUMN mongo_key;

SELECT (SELECT COUNT(*) FROM country) AS paises, (SELECT COUNT(*) FROM player) AS jogadores,
       (SELECT COUNT(*) FROM tournament) AS torneios, (SELECT COUNT(*) FROM `match`) AS jogos;