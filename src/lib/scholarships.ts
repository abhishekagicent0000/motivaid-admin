import { query } from "./db";
import { RowDataPacket, ResultSetHeader } from "mysql2/promise";

export async function getScholarships(limit = 100) {
  const safeLimit = Number(limit) || 100;
  const rows = await query<RowDataPacket[]>(
    `SELECT id, name, awarded_amount, available_from, closing_date, eligibility_requirements, selection_criteria, official_link, subject_area_ids, state_ids, easy_apply_ids, underrepresented_identities_ids, created_by, is_active, is_delete, created_datetime, updated_datetime
     FROM scholarships
     WHERE is_delete = 0
     ORDER BY created_datetime DESC
     LIMIT ${safeLimit}`
  );
  return rows.map((r: RowDataPacket) => ({
    id: r.id,
    name: r.name,
    awarded_amount: r.awarded_amount,
    available_from: r.available_from,
    closing_date: r.closing_date,
    eligibility_requirements: r.eligibility_requirements,
    selection_criteria: r.selection_criteria,
    official_link: r.official_link,
    subject_area_ids: r.subject_area_ids,
    state_ids: r.state_ids,
    easy_apply_ids: r.easy_apply_ids,
    underrepresented_identities_ids: r.underrepresented_identities_ids,
    created_by: r.created_by,
    is_active: r.is_active === 1 || r.is_active === true ? 1 : 0,
    is_delete: r.is_delete === 1 || r.is_delete === true ? 1 : 0,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  }));
}

export async function getScholarshipById(scholarshipId: number) {
  const rows = await query<RowDataPacket[]>(
    `SELECT id, name, awarded_amount, available_from, closing_date, eligibility_requirements, selection_criteria, official_link, subject_area_ids, state_ids, easy_apply_ids, underrepresented_identities_ids, created_by, is_active, is_delete, created_datetime, updated_datetime
     FROM scholarships
     WHERE id = ? AND is_delete = 0
     LIMIT 1`,
    [scholarshipId]
  );
  if (!rows || rows.length === 0) return null;
  const r = rows[0] as RowDataPacket;
  return {
    id: r.id,
    name: r.name,
    awarded_amount: r.awarded_amount,
    available_from: r.available_from,
    closing_date: r.closing_date,
    eligibility_requirements: r.eligibility_requirements,
    selection_criteria: r.selection_criteria,
    official_link: r.official_link,
    subject_area_ids: r.subject_area_ids,
    state_ids: r.state_ids,
    easy_apply_ids: r.easy_apply_ids,
    underrepresented_identities_ids: r.underrepresented_identities_ids,
    created_by: r.created_by,
    is_active: r.is_active === 1 || r.is_active === true ? 1 : 0,
    is_delete: r.is_delete === 1 || r.is_delete === true ? 1 : 0,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  };
}

export async function createScholarship(
  name: string,
  awarded_amount?: number | null,
  available_from?: string | null,
  closing_date?: string | null,
  eligibility_requirements?: string | null,
  selection_criteria?: string | null,
  official_link?: string | null,
  subject_area_ids?: string | null,
  state_ids?: string | null,
  easy_apply_ids?: string | null,
  underrepresented_identities_ids?: string | null,
  created_by?: number | null,
  is_active: boolean | number = 1
) {
  const val = is_active ? 1 : 0;
  const result = await query<ResultSetHeader>(
    `INSERT INTO scholarships (name, awarded_amount, available_from, closing_date, eligibility_requirements, selection_criteria, official_link, subject_area_ids, state_ids, easy_apply_ids, underrepresented_identities_ids, created_by, is_active, is_delete, created_datetime, updated_datetime)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, NOW(), NOW())`,
    [
      name,
      awarded_amount != null ? awarded_amount : null,
      available_from || null,
      closing_date || null,
      eligibility_requirements || null,
      selection_criteria || null,
      official_link || null,
      subject_area_ids || null,
      state_ids || null,
      easy_apply_ids || null,
      underrepresented_identities_ids || null,
      created_by || null,
      val,
    ]
  );
  return {
    id: result.insertId,
    name,
    awarded_amount: awarded_amount != null ? awarded_amount : null,
    available_from: available_from || null,
    closing_date: closing_date || null,
    eligibility_requirements: eligibility_requirements || null,
    selection_criteria: selection_criteria || null,
    official_link: official_link || null,
    subject_area_ids: subject_area_ids || null,
    state_ids: state_ids || null,
    easy_apply_ids: easy_apply_ids || null,
    underrepresented_identities_ids: underrepresented_identities_ids || null,
    created_by: created_by || null,
    is_active: val,
  };
}

export async function updateScholarship(
  scholarshipId: number,
  data: {
    name: string;
    awarded_amount?: number | null;
    available_from?: string | null;
    closing_date?: string | null;
    eligibility_requirements?: string | null;
    selection_criteria?: string | null;
    official_link?: string | null;
    subject_area_ids?: string | null;
    state_ids?: string | null;
    easy_apply_ids?: string | null;
    underrepresented_identities_ids?: string | null;
    is_active?: boolean | number;
  }
) {
  const val = data.is_active ? 1 : 0;
  await query<ResultSetHeader>(
    `UPDATE scholarships
     SET name = ?, awarded_amount = ?, available_from = ?, closing_date = ?, eligibility_requirements = ?, selection_criteria = ?, official_link = ?, subject_area_ids = ?, state_ids = ?, easy_apply_ids = ?, underrepresented_identities_ids = ?, is_active = ?, updated_datetime = NOW()
     WHERE id = ?`,
    [
      data.name,
      data.awarded_amount != null ? data.awarded_amount : null,
      data.available_from || null,
      data.closing_date || null,
      data.eligibility_requirements || null,
      data.selection_criteria || null,
      data.official_link || null,
      data.subject_area_ids || null,
      data.state_ids || null,
      data.easy_apply_ids || null,
      data.underrepresented_identities_ids || null,
      val,
      scholarshipId,
    ]
  );
  return {
    id: scholarshipId,
    ...data,
    is_active: val,
  };
}

export async function deleteScholarship(scholarshipId: number) {
  // Soft delete by setting is_delete = 1
  await query<ResultSetHeader>(
    `UPDATE scholarships SET is_delete = 1 WHERE id = ?`,
    [scholarshipId]
  );
  return { success: true, id: scholarshipId };
}

export default {};
