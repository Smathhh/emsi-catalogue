import * as SQLite from "expo-sqlite";

let dbPromise = null;
let initPromise = null;

export function getDB() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync("commandes.db");
  }
  return dbPromise;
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
          contenu TEXT
        );
      `);
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

export async function sauvegarderCommande(items, total) {
  await initDB();
  const db = await getDB();
  const date = new Date().toISOString();
  const contenu = JSON.stringify(items);

  const result = await db.runAsync(
    "INSERT INTO commandes (date, total, contenu) VALUES (?, ?, ?)",
    [date, total, contenu]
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
