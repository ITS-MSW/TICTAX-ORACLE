import oracledb from "oracledb";

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

const CONNECT =
  process.env.ORACLE_CONNECT || "127.0.0.1:1521/XEPDB1";

export function messageErreur(err: unknown): string {
  const msg =
    err && typeof err === "object" && "message" in err
      ? String((err as { message: string }).message)
      : String(err);
  const ligne = msg.split("\n").find((l) => l.includes("ORA-")) || msg;
  return ligne.trim();
}

export async function withDb<T>(
  user: string,
  password: string,
  fn: (conn: oracledb.Connection) => Promise<T>,
): Promise<T> {
  const conn = await oracledb.getConnection({
    user,
    password,
    connectString: CONNECT,
  });
  try {
    return await fn(conn);
  } finally {
    await conn.close();
  }
}

export async function testerConnexion(user: string, password: string) {
  await withDb(user, password, async (conn) => {
    await conn.execute("SELECT 1 FROM dual");
  });
}
