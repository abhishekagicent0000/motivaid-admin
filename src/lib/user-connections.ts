import { RowDataPacket } from "mysql2/promise";
import pool from "./db";

export interface UserConnection extends RowDataPacket {
  sent_to: number;
  sent_by: number;
  is_accepted: number;
  created_datetime: string;
  updated_datetime: string;
}

export interface UserName {
  first_name: string;
  last_name: string;
}

export async function getUserConnections(limit: number = 100) {
  try {
    const [rows] = await pool.query<UserConnection[]>(
      `SELECT sent_to, sent_by, is_accepted, created_datetime, updated_datetime 
       FROM users_connection 
       ORDER BY created_datetime DESC 
       LIMIT ?`,
      [limit]
    );
    return rows;
  } catch (error) {
    console.error("Error fetching user connections:", error);
    throw error;
  }
}

export async function getUserConnectionById(sentTo: number, sentBy: number) {
  try {
    const [rows] = await pool.query<UserConnection[]>(
      `SELECT sent_to, sent_by, is_accepted, created_datetime, updated_datetime 
       FROM users_connection 
       WHERE sent_to = ? AND sent_by = ?`,
      [sentTo, sentBy]
    );
    return rows.length > 0 ? rows[0] : null;
  } catch (error) {
    console.error("Error fetching user connection:", error);
    throw error;
  }
}

export async function getUserNameById(userId: number) {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT first_name, last_name FROM user_profiles WHERE user_id = ?`,
      [userId]
    );
    if (rows.length > 0) {
      const user = rows[0] as UserName;
      return `${user.first_name} ${user.last_name}`;
    }
    return `User ${userId}`;
  } catch (error) {
    console.error("Error fetching user name:", error);
    return `User ${userId}`;
  }
}
