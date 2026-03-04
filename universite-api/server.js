// server.js — Backend Express connecté à MongoDB
const express = require("express");
const { MongoClient } = require("mongodb");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const MONGO_URL = "mongodb://localhost:27017";
const DB_NAME   = "universite";

let db;

// Connexion MongoDB au démarrage
MongoClient.connect(MONGO_URL)
  .then(client => {
    db = client.db(DB_NAME);
    console.log("✅ Connecté à MongoDB :", DB_NAME);
  })
  .catch(err => {
    console.error("❌ Erreur MongoDB :", err);
    process.exit(1);
  });

// ── ROUTES ÉTUDIANTS ──────────────────────────────────────────
// GET tous les étudiants
app.get("/api/etudiants", async (req, res) => {
  try {
    const etudiants = await db.collection("etudiants").find().toArray();
    res.json(etudiants);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET étudiants par filière
app.get("/api/etudiants/filiere/:filiere", async (req, res) => {
  try {
    const etudiants = await db.collection("etudiants")
      .find({ filiere: req.params.filiere })
      .toArray();
    res.json(etudiants);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── ROUTES COURS ──────────────────────────────────────────────
// GET tous les cours
app.get("/api/cours", async (req, res) => {
  try {
    const cours = await db.collection("cours").find().toArray();
    res.json(cours);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET cours par niveau
app.get("/api/cours/niveau/:niveau", async (req, res) => {
  try {
    const cours = await db.collection("cours")
      .find({ niveau: req.params.niveau })
      .toArray();
    res.json(cours);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── ROUTES ENSEIGNANTS ────────────────────────────────────────
// GET tous les enseignants
app.get("/api/enseignants", async (req, res) => {
  try {
    const enseignants = await db.collection("enseignants").find().toArray();
    res.json(enseignants);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── ROUTE STATISTIQUES ────────────────────────────────────────
// GET nombre d'étudiants par filière
app.get("/api/stats/filieres", async (req, res) => {
  try {
    const result = await db.collection("etudiants").aggregate([
      { $group: { _id: "$filiere", total: { $sum: 1 } } },
      { $sort:  { total: -1 } },
      { $project: { _id: 0, filiere: "$_id", total: 1 } }
    ]).toArray();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET moyenne des notes par cours
app.get("/api/stats/moyennes", async (req, res) => {
  try {
    const result = await db.collection("etudiants").aggregate([
      { $unwind: "$inscriptions" },
      { $match:  { "inscriptions.note_finale": { $ne: null } } },
      { $group: {
          _id:      "$inscriptions.code_cours",
          intitule: { $first: "$inscriptions.intitule_cours" },
          moyenne:  { $avg:   "$inscriptions.note_finale" },
          nb_notes: { $sum: 1 }
      }},
      { $sort: { _id: 1 } },
      { $project: { _id: 0, code: "$_id", intitule: 1, moyenne: { $round: ["$moyenne", 2] }, nb_notes: 1 } }
    ]).toArray();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET répartition des statuts d'inscription
app.get("/api/stats/statuts", async (req, res) => {
  try {
    const result = await db.collection("etudiants").aggregate([
      { $unwind: "$inscriptions" },
      { $group: { _id: "$inscriptions.statut", total: { $sum: 1 } } },
      { $project: { _id: 0, statut: "$_id", total: 1 } }
    ]).toArray();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Démarrer le serveur
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`🚀 API disponible sur http://localhost:${PORT}`);
});
