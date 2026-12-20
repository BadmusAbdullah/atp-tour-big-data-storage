// Anexo D: estrutura (clean -> players, tournaments, matches)
db = db.getSiblingDB("atp");
var t = Date.now();

// jogadores do top 500: um por código ATP
db.clean.aggregate([
  { $group: { _id: "$PlayerId", Name: { $first: "$PlayerName" }, Born: { $max: "$Born" },
              Height: { $max: "$Height" }, Hand: { $max: "$Hand" }, Backhand: { $max: "$Backhand" } } },
  { $set: { Top500: true } },
  { $out: "players" }
], { allowDiskUse: true });

// adversários fora do top 500: só temos o nome, por isso o nome fica como _id
var nomesTop = db.players.distinct("Name");
db.clean.aggregate([
  { $match: { Opponent: { $nin: nomesTop.concat([""]) } } },
  { $group: { _id: "$Opponent" } },
  { $project: { Name: "$_id", Top500: { $literal: false } } },
  { $merge: { into: "players" } }
], { allowDiskUse: true });
db.players.createIndex({ Name: 1 });

// torneios: um por nome + data de início + local
var grandSlams = ["Australian Open", "Australian Open-1", "Australian Open-2", "Australian Championships",
                  "Roland Garros", "French Championships", "Wimbledon", "US Open", "US Championships"];
db.clean.aggregate([
  { $group: { _id: { Name: "$Tournament", StartDate: "$StartDate", Location: "$Location" },
              EndDate: { $max: "$EndDate" }, Ground: { $max: "$Ground" } } },
  { $project: { _id: 0, Name: "$_id.Name", StartDate: "$_id.StartDate", Location: "$_id.Location",
                EndDate: 1, Ground: 1, GrandSlam: { $in: ["$_id.Name", grandSlams] } } },
  { $out: "tournaments" }
], { allowDiskUse: true });

// jogos: cada linha passa a vencedor/perdedor; o mesmo jogo visto pelos dois lados junta-se num só
db.clean.aggregate([
  { $match: { Opponent: { $ne: "" } } },
  { $project: {
      Tournament: 1, StartDate: 1, Location: 1, Round: 1, Walkover: 1,
      Winner:   { $cond: [{ $eq: ["$WL", "W"] }, "$PlayerName", "$Opponent"] },
      Loser:    { $cond: [{ $eq: ["$WL", "W"] }, "$Opponent", "$PlayerName"] },
      WinnerId: { $cond: [{ $eq: ["$WL", "W"] }, "$PlayerId", null] },
      LoserId:  { $cond: [{ $eq: ["$WL", "L"] }, "$PlayerId", null] },
      ScoreW:   { $cond: [{ $eq: ["$WL", "W"] }, "$Score", null] },
      ScoreL:   { $cond: [{ $eq: ["$WL", "L"] }, "$Score", null] }
  } },
  { $group: {
      _id: { t: "$Tournament", s: "$StartDate", l: "$Location", r: "$Round", w: "$Winner", p: "$Loser" },
      WinnerId: { $max: "$WinnerId" }, LoserId: { $max: "$LoserId" },
      ScoreW: { $max: "$ScoreW" }, ScoreL: { $max: "$ScoreL" }, Walkover: { $max: "$Walkover" }
  } },
  // quando só temos a linha de um dos lados, o id do outro jogador vem pelo nome
  { $lookup: { from: "players", localField: "_id.w", foreignField: "Name", as: "pw" } },
  { $lookup: { from: "players", localField: "_id.p", foreignField: "Name", as: "pl" } },
  { $project: {
      _id: 0, Tournament: "$_id.t", StartDate: "$_id.s", Location: "$_id.l", Round: "$_id.r",
      WinnerId: { $ifNull: ["$WinnerId", { $arrayElemAt: ["$pw._id", 0] }] },
      LoserId:  { $ifNull: ["$LoserId",  { $arrayElemAt: ["$pl._id", 0] }] },
      Score: { $ifNull: ["$ScoreW", "$ScoreL"] },   // de preferência na perspetiva do vencedor
      Walkover: 1
  } },
  { $out: "matches" }
], { allowDiskUse: true });

// verificação
print("players: " + db.players.countDocuments() + "  (top 500: " + db.players.countDocuments({ Top500: true }) + ")");
print("tournaments: " + db.tournaments.countDocuments() + "  (grand slam: " + db.tournaments.countDocuments({ GrandSlam: true }) + ")");
print("matches: " + db.matches.countDocuments() + "  (walkovers: " + db.matches.countDocuments({ Walkover: true }) + ")");
print("jogos sem id de jogador: " + db.matches.countDocuments({ $or: [{ WinnerId: null }, { LoserId: null }] }));
print("tempo: " + (Date.now() - t) / 1000 + " s");