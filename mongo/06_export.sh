# Anexo F: exportar as coleções limpas para CSV (para carregar no MySQL)
mkdir -p csv
mongoexport --db atp --collection countries   --type=csv --out csv/countries.csv   --fields Code,Name
mongoexport --db atp --collection players     --type=csv --out csv/players.csv     --fields _id,Name,Born,Height,Hand,Backhand,Top500,Country
mongoexport --db atp --collection tournaments --type=csv --out csv/tournaments.csv --fields Name,StartDate,EndDate,Location,Ground,GrandSlam,Country
mongoexport --db atp --collection matches     --type=csv --out csv/matches.csv     --fields Tournament,StartDate,Location,Round,WinnerId,LoserId,Score,Walkover
wc -l csv/*.csv