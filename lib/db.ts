import mysql from "mysql2/promise";

export const db = mysql.createPool({
  host: "172.27.160.1",   // tu IP real del adaptador WSL
  user: "root",
  password: "",
  database: "omegapcs",   // ⬅ AQUI el cambio
  port: 3306,
});
