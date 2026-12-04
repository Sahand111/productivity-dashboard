import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync("tasks.db");

export default db;