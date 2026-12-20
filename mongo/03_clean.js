// Anexo C: limpeza dos dados (raw -> clean
// a coleção raw fica igual, o resultado vai para a coleção clean
db = db.getSiblingDB("atp");
var t = Date.now();

db.raw.aggregate([
  // duplicados exatos: agrupar pelo documento todo (sem _id), fica só um
  { $project: { _id: 0 } },
  { $group: { _id: "$$ROOT" } },
  { $replaceRoot: { newRoot: "$_id" } },

  // tirar byes e linhas sem W/L, não são jogos
  { $match: { Oponent: { $ne: "bye" }, WL: { $in: ["W", "L"] } } },

  // campos auxiliares
  { $set: {
      link: { $split: ["$LinkPlayer", "/"] },
      maos: { $split: [{ $ifNull: ["$Hand", ""] }, ", "] },
      datas: { $split: ["$Date", " - "] },
      scoreTxt: { $toString: "$Score" }
  } },
  { $set: {
      inicio: { $dateFromString: { dateString: { $arrayElemAt: ["$datas", 0] }, format: "%Y.%m.%d", onError: null, onNull: null } },
      fim: { $dateFromString: { dateString: { $arrayElemAt: ["$datas", 1] }, format: "%Y.%m.%d", onError: null, onNull: null } }
  } },

  // campos finais
  { $project: {
      _id: 0,
      PlayerId: { $arrayElemAt: ["$link", 6] },
      PlayerName: { $trim: { input: "$PlayerName" } },
      Born: { $cond: [{ $in: ["$Born", ["", "null"]] }, null, "$Born"] },
      Height: { $cond: [{ $and: [{ $isNumber: "$Height" }, { $gte: ["$Height", 150] }, { $lte: ["$Height", 220] }] }, "$Height", null] },
      Hand: { $switch: { branches: [
          { case: { $eq: [{ $arrayElemAt: ["$maos", 0] }, "Right-Handed"] }, then: "Right" },
          { case: { $eq: [{ $arrayElemAt: ["$maos", 0] }, "Left-Handed"] }, then: "Left" },
          { case: { $eq: [{ $arrayElemAt: ["$maos", 0] }, "Ambidextrous"] }, then: "Ambidextrous" }
        ], default: null } },
      Backhand: { $switch: { branches: [
          { case: { $eq: [{ $arrayElemAt: ["$maos", 1] }, "Two-Handed Backhand"] }, then: "Two-Handed" },
          { case: { $eq: [{ $arrayElemAt: ["$maos", 1] }, "One-Handed Backhand"] }, then: "One-Handed" }
        ], default: null } },
      Tournament: { $replaceAll: { input: "$Tournament", find: "&amp;", replacement: "&" } },
      Location: { $cond: [{ $eq: ["$Location", ""] }, null,
                  { $replaceAll: { input: "$Location", find: "&amp;", replacement: "&" } }] },
      StartDate: "$inicio",
      EndDate: { $cond: [{ $gte: ["$fim", "$inicio"] }, "$fim", null] },
      Ground: { $cond: [{ $in: ["$Ground", ["Hard", "Clay", "Grass", "Carpet"]] }, "$Ground", null] },
      Round: "$GameRound",
      Opponent: { $trim: { input: "$Oponent" } },
      OpponentRank: { $cond: [{ $and: [{ $isNumber: "$GameRank" }, { $gt: ["$GameRank", 0] }] }, "$GameRank", null] },
      WL: 1,
      Score: { $cond: [{ $in: ["$scoreTxt", ["", "null"]] }, null, "$scoreTxt"] },
      Walkover: { $regexMatch: { input: { $ifNull: ["$scoreTxt", ""] }, regex: /W\/O/ } }
  } },
  { $out: "clean" }
], { allowDiskUse: true });

// verificação
print("clean: " + db.clean.countDocuments() + " (esperado 1286829)");
print("walkovers: " + db.clean.countDocuments({ Walkover: true }) + " (esperado 5497)");
print("sem data de inicio: " + db.clean.countDocuments({ StartDate: null }));
printjson(db.clean.findOne({ PlayerName: "Novak Djokovic", Tournament: "Wimbledon" }));
print("tempo: " + (Date.now() - t) / 1000 + " s");