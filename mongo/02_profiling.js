// Anexo B: análise exploratória dos dados brutos (só leitura)
db = db.getSiblingDB("atp");

print("1.Total de documentos: " + db.raw.countDocuments());

print("\n2.Duplicados exatos (linhas a mais):");
printjson(db.raw.aggregate([
  { $project: { _id: 0 } },
  { $group: { _id: "$$ROOT", n: { $sum: 1 } } },
  { $match: { n: { $gt: 1 } } },
  { $group: { _id: null, linhas_a_mais: { $sum: { $subtract: ["$n", 1] } } } }
], { allowDiskUse: true }).toArray());

print("\n3.Byes: " + db.raw.countDocuments({ Oponent: "bye" }));
print("Byes com WL vazio: " + db.raw.countDocuments({ Oponent: "bye", WL: "" }));
print("Linhas com WL vazio que não são byes: " + db.raw.countDocuments({ Oponent: { $ne: "bye" }, WL: "" }));
print("Walkovers (W/O): " + db.raw.countDocuments({ Score: /W\/O/ }));
print("Desistências (RET): " + db.raw.countDocuments({ Score: /RET/ }));

print("\n4. Valores de WL, Ground e Hand:");
["WL", "Ground", "Hand"].forEach(function (campo) {
  print("-" + campo);
  db.raw.aggregate([
    {$group: { _id: "$" + campo, n: { $sum: 1 } } },
    {$sort: { n: -1 } }
  ]).forEach(function (d) { print(" " + d._id + " -> " + d.n); });
});

print("\n5.Tipos de dados em Height e GameRank:");
printjson(db.raw.aggregate([
  { $group: { _id: { Height: { $type: "$Height" }, GameRank: { $type: "$GameRank" } }, n: { $sum: 1 } } }
]).toArray());

print("\n6.Nomes com mais de um LinkPlayer (homónimos):");
printjson(db.raw.aggregate([
  { $group: { _id: "$PlayerName", links: { $addToSet: "$LinkPlayer" } } },
  { $match: { "links.1": { $exists: true } } },
  { $project: { _id: 1 } }
]).toArray());

print("\n7.Nomes dos torneios do Grand Slam:");
printjson(db.raw.distinct("Tournament", { Tournament: /Australian|Roland|French|Wimbledon|US Open|U\.S\. Open|US Championships/ }));

print("\n8.Amostra de Date, Location e Born:");
printjson(db.raw.aggregate([
  { $sample: { size: 10 } },
  { $project: { _id: 0, Date: 1, Location: 1, Born: 1 } }
]).toArray());