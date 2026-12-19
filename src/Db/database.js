import * as SQLite from "expo-sqlite";

let dbPromise = null;
let initPromise = null;

export function getDB() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync("commandes.db");
  }
  return dbPromise;
}

// Une coordonnée doit être un vrai nombre, sinon on enregistre NULL
function nombreOuNull(valeur) {
  return typeof valeur === "number" && Number.isFinite(valeur) ? valeur : null;
}

export async function initDB() {
  if (!initPromise) {
    initPromise = (async () => {
      const db = await getDB();
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS commandes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          date TEXT,
          total REAL,
          contenu TEXT,
          latitude REAL,
          longitude REAL,
          ville TEXT
        );
      `);

      // Migration douce pour les bases existantes sans perdre les commandes
      const colonnes = await db.getAllAsync("PRAGMA table_info(commandes)");
      const nomsColonnes = colonnes.map((c) => c.name);
      if (!nomsColonnes.includes("latitude")) {
        await db.execAsync("ALTER TABLE commandes ADD COLUMN latitude REAL");
      }
      if (!nomsColonnes.includes("longitude")) {
        await db.execAsync("ALTER TABLE commandes ADD COLUMN longitude REAL");
      }
      if (!nomsColonnes.includes("ville")) {
        await db.execAsync("ALTER TABLE commandes ADD COLUMN ville TEXT");
      }
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

export async function sauvegarderCommande(items, total, position = null) {
  await initDB();
  const db = await getDB();
  const date = new Date().toISOString();
  const contenu = JSON.stringify(items);
  const latitude = nombreOuNull(position?.latitude);
  const longitude = nombreOuNull(position?.longitude);
  const ville = position?.ville ? String(position.ville) : null;

  const result = await db.runAsync(
    "INSERT INTO commandes (date, total, contenu, latitude, longitude, ville) VALUES (?, ?, ?, ?, ?, ?)",
    [date, total, contenu, latitude, longitude, ville]
  );

  return result.lastInsertRowId;
}

export async function getCommandes() {
  await initDB();
  const db = await getDB();
  const rows = await db.getAllAsync(
    "SELECT * FROM commandes ORDER BY id DESC"
  );

  return rows.map((row) => ({
    ...row,
    contenu: row.contenu ? JSON.parse(row.contenu) : [],
  }));
}

export async function supprimerCommande(id) {
  await initDB();
  const db = await getDB();
  await db.runAsync("DELETE FROM commandes WHERE id = ?", [id]);
}
