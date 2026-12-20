-- Anexo J: consultas pedidas no enunciado
USE atp;

-- Q01: jogadores, torneios e jogos por país (sem walkovers)
SELECT c.name AS pais,
       COALESCE(p.jogadores, 0) AS jogadores,
       COALESCE(t.torneios, 0) AS torneios,
       COALESCE(t.jogos, 0) AS jogos
FROM country c
LEFT JOIN (SELECT country_code, COUNT(*) AS jogadores
           FROM player GROUP BY country_code) p ON p.country_code = c.code
LEFT JOIN (SELECT t.country_code, COUNT(DISTINCT t.tournament_id) AS torneios, COUNT(m.match_id) AS jogos
           FROM tournament t
           LEFT JOIN `match` m ON m.tournament_id = t.tournament_id AND m.walkover = 0
           GROUP BY t.country_code) t ON t.country_code = c.code
WHERE p.jogadores IS NOT NULL OR t.torneios IS NOT NULL
ORDER BY jogos DESC;

-- Q02: top 10 por percentagem de vitórias (mínimo 100 jogos, sem walkovers)
SELECT p.name AS jogador,
       ROUND(100 * v.vitorias / (v.vitorias + COALESCE(d.derrotas, 0)), 2) AS taxa_sucesso
FROM (SELECT winner_id, COUNT(*) AS vitorias FROM `match` WHERE walkover = 0 GROUP BY winner_id) v
LEFT JOIN (SELECT loser_id, COUNT(*) AS derrotas FROM `match` WHERE walkover = 0 GROUP BY loser_id) d
       ON d.loser_id = v.winner_id
JOIN player p ON p.player_id = v.winner_id
WHERE v.vitorias + COALESCE(d.derrotas, 0) >= 100
ORDER BY taxa_sucesso DESC
LIMIT 10;

-- Q03: top 10 esquerdinos por percentagem de vitórias em Grand Slams (mínimo 20 jogos)
SELECT p.name AS jogador, ROUND(100 * SUM(x.vitoria) / COUNT(*), 2) AS taxa_sucesso_gs
FROM (SELECT m.winner_id AS player_id, 1 AS vitoria FROM `match` m
        JOIN tournament t ON t.tournament_id = m.tournament_id
        WHERE t.grand_slam = 1 AND m.walkover = 0
      UNION ALL
      SELECT m.loser_id, 0 FROM `match` m
        JOIN tournament t ON t.tournament_id = m.tournament_id
        WHERE t.grand_slam = 1 AND m.walkover = 0) x
JOIN player p ON p.player_id = x.player_id
WHERE p.hand = 'Left'
GROUP BY p.player_id, p.name
HAVING COUNT(*) >= 20
ORDER BY taxa_sucesso_gs DESC
LIMIT 10;

-- Q04: top 5 por número de vitórias em piso duro (sem walkovers)
SELECT p.name AS jogador, COUNT(*) AS vitorias_hard
FROM `match` m
JOIN tournament t ON t.tournament_id = m.tournament_id
JOIN player p ON p.player_id = m.winner_id
WHERE t.ground = 'Hard' AND m.walkover = 0
GROUP BY p.player_id, p.name
ORDER BY vitorias_hard DESC, p.name
LIMIT 5;