// Anexo E: países -> código ISO 3166-1 alfa-2 (lista DataHub)
db = db.getSiblingDB("atp");

// nomes que aparecem nos dados escritos de forma diferente da lista ISO
var manual = {
  "U.S.A.": "US", "U.S.A": "US", "USA": "US", "US": "US",
  "Great Britain": "GB", "England": "GB", "Scotland": "GB", "Wales": "GB", "UK": "GB",
  "Russia": "RU", "Turkey": "TR", "Czech Republic": "CZ", "Czechoslovakia": "CZ",
  "Slovak Republic": "SK", "Korea": "KR", "South Korea": "KR", "Iran": "IR",
  "Venezuela": "VE", "Bolivia": "BO", "Vietnam": "VN", "Chinese Taipei": "TW", "Taiwan": "TW",
  "Bosnia & Herzegovina": "BA", "Bosnia-Herzegovina": "BA", "Macedonia": "MK",
  "Yugoslavia": "RS", "Serbia & Montenegro": "RS", "The Netherlands": "NL",
  "Moldova": "MD", "Ivory Coast": "CI", "Syria": "SY", "U.A.E.": "AE", "NZ": "NZ", "SA": "ZA"
};

// nome ISO (em minúsculas) -> código
var iso = {};
db.countries.find().forEach(function (c) { iso[c.Name.toLowerCase()] = c.Code; });

function paraCodigo(texto) {
  if (!texto) return null;
  var pais = texto.split(",").pop().trim();
  if (manual[pais]) return manual[pais];
  if (iso[pais.toLowerCase()]) return iso[pais.toLowerCase()];
  if (/^[A-Z]{2}$/.test(pais)) return "US";
  return null;
}

// torneios: país do local
db.tournaments.updateMany({}, { $set: { Country: null } });
db.tournaments.distinct("Location").forEach(function (loc) {
  db.tournaments.updateMany({ Location: loc }, { $set: { Country: paraCodigo(loc) } });
});

// jogadores: país do local de nascimento
db.players.updateMany({}, { $set: { Country: null } });
db.players.distinct("Born").forEach(function (b) {
  db.players.updateMany({ Born: b }, { $set: { Country: paraCodigo(b) } });
});

// verificação
print("torneios com país: " + db.tournaments.countDocuments({ Country: { $ne: null } }) + " de " + db.tournaments.countDocuments());
print("jogadores top 500 com local de nascimento: " + db.players.countDocuments({ Born: { $ne: null } }));
print("jogadores top 500 com país: " + db.players.countDocuments({ Country: { $ne: null } }));
print("locais de torneios que ficaram sem país (top 10):");
db.tournaments.aggregate([
  { $match: { Country: null } },
  { $group: { _id: "$Location", n: { $sum: 1 } } },
  { $sort: { n: -1 } }, { $limit: 10 }
]).forEach(function (d) { print("   " + d._id + " -> " + d.n); });