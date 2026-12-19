import * as SQLite from "expo-sqlite";
import { estModeleVisageValide } from "../utilitaires/faceIdCamera";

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

      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS utilisateurs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nom TEXT NOT NULL,
          login TEXT NOT NULL UNIQUE,
          password TEXT NOT NULL,
          role TEXT DEFAULT 'etudiant',
          face_photo TEXT,
          face_signature TEXT
        );
      `);

      // Utilisateurs par défaut (pour qu'ils puissent aussi enregistrer leur Face ID)
      await db.runAsync(
        "INSERT OR IGNORE INTO utilisateurs (nom, login, password, role) VALUES (?, ?, ?, ?)",
        ["Enseignant", "admin", "1234", "admin"]
      );
      await db.runAsync(
        "INSERT OR IGNORE INTO utilisateurs (nom, login, password, role) VALUES (?, ?, ?, ?)",
        ["Etudiant EMSI", "emsi", "2026", "etudiant"]
      );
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

function mapperUtilisateur(row) {
  if (!row) return null;
  let faceSignature = null;
  if (row.face_signature) {
    try {
      faceSignature = JSON.parse(row.face_signature);
    } catch {
      faceSignature = null;
    }
  }
  return {
    id: row.id,
    nom: row.nom,
    login: row.login,
    role: row.role ?? "etudiant",
    facePhoto: row.face_photo ?? null,
    faceSignature,
  };
}

export async function inscrireUtilisateur({
  nom,
  login,
  password,
  facePhoto = null,
  faceSignature = null,
}) {
  await initDB();
  const nomNettoye = String(nom ?? "").trim();
  const loginNettoye = String(login ?? "").trim();
  const passwordNettoye = String(password ?? "");

  if (!nomNettoye || !loginNettoye || !passwordNettoye) {
    throw new Error("Veuillez remplir le nom, le login et le mot de passe.");
  }

  const db = await getDB();
  const signatureJson = faceSignature ? JSON.stringify(faceSignature) : null;

  try {
    const result = await db.runAsync(
      "INSERT INTO utilisateurs (nom, login, password, role, face_photo, face_signature) VALUES (?, ?, ?, ?, ?, ?)",
      [nomNettoye, loginNettoye, passwordNettoye, "etudiant", facePhoto, signatureJson]
    );
    return {
      id: result.lastInsertRowId,
      nom: nomNettoye,
      login: loginNettoye,
      role: "etudiant",
      facePhoto,
      faceSignature,
    };
  } catch (err) {
    const msg = String(err?.message ?? "");
    if (msg.toUpperCase().includes("UNIQUE")) {
      throw new Error("Ce login est déjà utilisé.");
    }
    throw err;
  }
}

export async function verifierUtilisateurDB(login, password) {
  await initDB();
  const db = await getDB();
  const row = await db.getFirstAsync(
    "SELECT id, nom, login, role, face_photo, face_signature FROM utilisateurs WHERE login = ? AND password = ?",
    [String(login ?? "").trim(), String(password ?? "")]
  );
  return mapperUtilisateur(row);
}

export async function getUtilisateursAvecVisage() {
  await initDB();
  const db = await getDB();
  const rows = await db.getAllAsync(
    "SELECT id, nom, login, role, face_photo, face_signature FROM utilisateurs WHERE face_signature IS NOT NULL"
  );
  return rows.map(mapperUtilisateur).filter((u) => estModeleVisageValide(u?.faceSignature));
}

export async function mettreAJourVisageUtilisateur(login, facePhoto, faceSignature) {
  await initDB();
  const db = await getDB();
  const signatureJson = faceSignature ? JSON.stringify(faceSignature) : null;
  await db.runAsync(
    "UPDATE utilisateurs SET face_photo = ?, face_signature = ? WHERE login = ?",
    [facePhoto ?? null, signatureJson, String(login ?? "").trim()]
  );
}
