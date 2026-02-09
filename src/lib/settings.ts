import { query } from "./db";
import { RowDataPacket } from "mysql2/promise";

export interface Setting {
  id: number;
  key: string;
  value: string;
  is_active: number;
  created_datetime: string;
  updated_datetime: string;
}

export async function getSettings(limit?: number): Promise<Setting[]> {
  const safeLimit =
    typeof limit === "number" && isFinite(limit) && limit > 0 ? limit : 100;
  const rows = await query<RowDataPacket[]>(
    `SELECT * FROM app_settings ORDER BY created_datetime DESC LIMIT ${safeLimit}`
  );
  return rows as unknown as Setting[];
}

export async function getSettingById(id: number): Promise<Setting | null> {
  try {
    if (!id || isNaN(id)) {
      return null;
    }
    const sql = `SELECT * FROM app_settings WHERE id = ${id}`;
    const rows = await query<RowDataPacket[]>(sql);
    return (rows[0] as unknown as Setting) || null;
  } catch (error) {
    console.error(
      `getSettingById: error fetching setting with id ${id}:`,
      error
    );
    throw error;
  }
}
