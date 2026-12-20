# ATP Tour: Armazenamento para Big Data (Grupo 4)

Projeto da unidade curricular **Armazenamento para Big Data (ABD)** (*Big Data Storage*), ISCTE – Instituto Universitário de Lisboa, ano letivo 2026/27. Os dados de jogos ATP (`atpplayers.json`) são limpos e estruturados em MongoDB, exportados para CSV e carregados num modelo relacional em MySQL.

Autores: Badmus, Carvalho, Pena.

## Estrutura

| Pasta / ficheiro | Conteúdo |
|---|---|
| `mongo/01_import.sh` | Importação do JSON para a coleção `raw` |
| `mongo/02_profiling.js` | Análise exploratória dos dados brutos |
| `mongo/03_clean.js` | Limpeza (`raw` -> `clean`) |
| `mongo/04_structure.js` | Jogadores, adversários, torneios e jogos |
| `mongo/05_countries.js` | Extração do país a partir do local |
| `mongo/06_export.sh` | Exportação para CSV |
| `mysql/07_schema.sql` | Esquema relacional |
| `mysql/08_load.sql` | Carregamento dos CSV |
| `mysql/09_indexes.sql` | Índices |
| `mysql/10_queries.sql` | Consultas |
| `csv/` | CSV exportados (players, tournaments, countries) |
| `grupo4_Badmus_Carvalho_Pena.zip` | Dump da base de dados MySQL |

## Ficheiros não incluídos

Por excederem os limites do GitHub, ficam fora do repositório: `atpplayers.json` (dados originais, ~629 MB) e `csv/matches.csv` (~63 MB). O `matches.csv` pode ser gerado de novo com `mongo/06_export.sh`, e o dump completo está em `grupo4_Badmus_Carvalho_Pena.zip`.

## Ordem de execução

1. `bash mongo/01_import.sh` (na pasta com `atpplayers.json`)
2. `mongosh mongo/02_profiling.js` … `mongosh mongo/05_countries.js`
3. `bash mongo/06_export.sh`
4. Em MySQL: `07_schema.sql`, `08_load.sql`, `09_indexes.sql`, `10_queries.sql`

Em alternativa, restaurar o dump: `unzip grupo4_Badmus_Carvalho_Pena.zip && mysql < grupo4_Badmus_Carvalho_Pena.sql`.
