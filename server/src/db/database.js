import Database from "better-sqlite3";

const db = new Database("tasks.db");

export default db;