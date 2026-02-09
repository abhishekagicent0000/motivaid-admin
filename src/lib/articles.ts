import { query } from "./db";
import { RowDataPacket, ResultSetHeader } from "mysql2/promise";

export async function getArticles(limit = 100) {
  const safeLimit = Number(limit) || 100;
  const rows = await query<RowDataPacket[]>(
    `SELECT id, created_by, title, image_url, description, link, created_datetime, updated_datetime
     FROM articles
     ORDER BY created_datetime DESC
     LIMIT ${safeLimit}`
  );
  return rows.map((r: RowDataPacket) => ({
    id: r.id,
    created_by: r.created_by,
    title: r.title,
    image_url: r.image_url,
    description: r.description,
    link: r.link,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  }));
}

export async function getArticleById(articleId: number) {
  const rows = await query<RowDataPacket[]>(
    `SELECT id, created_by, title, image_url, description, link, created_datetime, updated_datetime
     FROM articles
     WHERE id = ?
     LIMIT 1`,
    [articleId]
  );
  if (!rows || rows.length === 0) return null;
  const r = rows[0] as RowDataPacket;
  return {
    id: r.id,
    created_by: r.created_by,
    title: r.title,
    image_url: r.image_url,
    description: r.description,
    link: r.link,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  };
}

export async function createArticle(
  title: string,
  image_url?: string | null,
  description?: string | null,
  link?: string | null,
  created_by?: number | null
) {
  const result = await query<ResultSetHeader>(
    `INSERT INTO articles (created_by, title, image_url, description, link, created_datetime, updated_datetime)
     VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
    [
      created_by || null,
      title,
      image_url || null,
      description || null,
      link || null,
    ]
  );
  return {
    id: result.insertId,
    created_by: created_by || null,
    title,
    image_url: image_url || null,
    description: description || null,
    link: link || null,
  };
}

export async function updateArticle(
  articleId: number,
  title: string,
  image_url?: string | null,
  description?: string | null,
  link?: string | null
) {
  await query<ResultSetHeader>(
    `UPDATE articles
     SET title = ?, image_url = ?, description = ?, link = ?, updated_datetime = NOW()
     WHERE id = ?`,
    [title, image_url || null, description || null, link || null, articleId]
  );
  return {
    id: articleId,
    title,
    image_url: image_url || null,
    description: description || null,
    link: link || null,
  };
}

export async function deleteArticle(articleId: number) {
  await query<ResultSetHeader>(`DELETE FROM articles WHERE id = ?`, [
    articleId,
  ]);
  return { success: true, id: articleId };
}

export default {};
