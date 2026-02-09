import { query } from "./db";
import { RowDataPacket } from "mysql2/promise";

export interface Task {
  id: number;
  created_for: string;
  created_by: number;
  created_by_type: "STUDENT" | "COUNSELOR";
  title: string;
  task_description: string;
  goal_description: string;
  start_date: string | null;
  end_date: string | null;
  milestone: string | null;
  due_date: string | null;
  created_datetime: string;
  updated_datetime: string;
  is_complete: number;
  completed_datetime: string | null;
}

export interface UserProfile {
  user_id: number;
  first_name: string;
  last_name: string;
}

export async function getUserNameById(userId: number): Promise<string | null> {
  try {
    const rows = await query<RowDataPacket[]>(
      `SELECT user_id, first_name, last_name FROM user_profiles WHERE user_id = ${userId}`
    );
    if (rows.length > 0) {
      const user = rows[0] as unknown as UserProfile;
      return `${user.first_name} ${user.last_name}`.trim();
    }
    return null;
  } catch (error) {
    console.error(
      `getUserNameById: error fetching user with id ${userId}:`,
      error
    );
    return null;
  }
}

export async function getTasks(limit?: number): Promise<Task[]> {
  const safeLimit =
    typeof limit === "number" && isFinite(limit) && limit > 0 ? limit : 100;
  console.log(`getTasks: executing query with limit ${safeLimit}`);
  const rows = await query<RowDataPacket[]>(
    `SELECT * FROM Task ORDER BY created_datetime DESC LIMIT ${safeLimit}`
  );
  return rows as unknown as Task[];
}

export async function getTaskById(id: number): Promise<Task | null> {
  try {
    console.log(`getTaskById: fetching task with id ${id}, type: ${typeof id}`);
    if (!id || isNaN(id)) {
      console.log(`getTaskById: invalid id ${id}`);
      return null;
    }
    const sql = `SELECT * FROM Task WHERE id = ${id}`;
    console.log(`getTaskById: executing SQL:`, sql);
    const rows = await query<RowDataPacket[]>(sql);
    console.log(`getTaskById: found ${rows.length} rows, rows:`, rows);
    return (rows[0] as unknown as Task) || null;
  } catch (error) {
    console.error(`getTaskById: error fetching task with id ${id}:`, error);
    throw error;
  }
}
