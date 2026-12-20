-- Anexo I: índices para as consultas
-- As FK precisam de um índice que comece pela sua coluna. Em player e tournament fica o índice criado pela FK (country_code);
-- em match, os índices compostos abaixo e o UNIQUE (tournament_id, round, winner_id, loser_id) servem as FK, e o MariaDB
-- deixa de manter os índices simples que tinha criado para winner_id e loser_id.
USE atp;
CREATE INDEX idx_tournament_ground ON tournament (ground);
CREATE INDEX idx_tournament_gs ON tournament (grand_slam);
CREATE INDEX idx_player_hand ON player (hand);

-- índices compostos que cobrem as colunas usadas nas consultas (evitam ler a tabela match)
CREATE INDEX idx_match_winner ON `match` (winner_id, walkover);
CREATE INDEX idx_match_loser ON `match` (loser_id, walkover);
CREATE INDEX idx_match_tournament ON `match` (tournament_id, walkover, winner_id);