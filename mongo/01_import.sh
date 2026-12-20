# Anexo A: importação dos dados brutos para MongoDB
# drop apaga a coleção antes, para a importação poder ser repetida.
mongoimport --db atp --collection raw --drop --file atpplayers.json

# lista de países ISO 3166-1 (DataHub, indicada no enunciado)
curl -L -o countries.csv https://datahub.io/core/country-list/r/data.csv
mongoimport --db atp --collection countries --drop --type csv --headerline --file countries.csv