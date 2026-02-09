import { query } from "./db";
import { RowDataPacket, ResultSetHeader } from "mysql2/promise";
import { getPublicUrlForKey } from "./s3";

// ============= Master Academic Interest Functions =============

// Get all academic interests
export async function getAcademicInterests(limit = 100) {
  const safeLimit = Number(limit) || 100;
  const rows = await query<RowDataPacket[]>(
    `SELECT interest_id, interest_name, created_datetime, updated_datetime
     FROM master_academic_interest
     ORDER BY interest_name ASC
     LIMIT ${safeLimit}`
  );
  return rows.map((r: RowDataPacket) => ({
    interest_id: r.interest_id,
    interest_name: r.interest_name,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  }));
}

// Get a single academic interest by ID
export async function getAcademicInterestById(interestId: number) {
  const rows = await query<RowDataPacket[]>(
    `SELECT interest_id, interest_name, created_datetime, updated_datetime
     FROM master_academic_interest
     WHERE interest_id = ?
     LIMIT 1`,
    [interestId]
  );
  if (!rows || rows.length === 0) return null;
  const r = rows[0] as RowDataPacket;
  return {
    interest_id: r.interest_id,
    interest_name: r.interest_name,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  };
}

// Create a new academic interest
export async function createAcademicInterest(interestName: string) {
  const result = await query<ResultSetHeader>(
    `INSERT INTO master_academic_interest (interest_name, created_datetime, updated_datetime)
     VALUES (?, NOW(), NOW())`,
    [interestName]
  );
  return {
    interest_id: result.insertId,
    interest_name: interestName,
  };
}

// Update an academic interest
export async function updateAcademicInterest(
  interestId: number,
  interestName: string
) {
  await query<ResultSetHeader>(
    `UPDATE master_academic_interest
     SET interest_name = ?, updated_datetime = NOW()
     WHERE interest_id = ?`,
    [interestName, interestId]
  );
  return {
    interest_id: interestId,
    interest_name: interestName,
  };
}

// Delete an academic interest
export async function deleteAcademicInterest(interestId: number) {
  await query<ResultSetHeader>(
    `DELETE FROM master_academic_interest WHERE interest_id = ?`,
    [interestId]
  );
  return { success: true, interest_id: interestId };
}

// ============= Master College Journey Stage Functions =============

// Get all college journey stages
export async function getCollegeJourneyStages(limit = 100) {
  const safeLimit = Number(limit) || 100;
  const rows = await query<RowDataPacket[]>(
    `SELECT stage_id, stage_name, description, created_datetime, updated_datetime
     FROM master_college_journey_stage
     ORDER BY stage_name ASC
     LIMIT ${safeLimit}`
  );
  return rows.map((r: RowDataPacket) => ({
    stage_id: r.stage_id,
    stage_name: r.stage_name,
    description: r.description,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  }));
}

// Get a single college journey stage by ID
export async function getCollegeJourneyStageById(stageId: number) {
  const rows = await query<RowDataPacket[]>(
    `SELECT stage_id, stage_name, description, created_datetime, updated_datetime
     FROM master_college_journey_stage
     WHERE stage_id = ?
     LIMIT 1`,
    [stageId]
  );
  if (!rows || rows.length === 0) return null;
  const r = rows[0] as RowDataPacket;
  return {
    stage_id: r.stage_id,
    stage_name: r.stage_name,
    description: r.description,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  };
}

// Create a new college journey stage
export async function createCollegeJourneyStage(
  stageName: string,
  description?: string
) {
  const result = await query<ResultSetHeader>(
    `INSERT INTO master_college_journey_stage (stage_name, description, created_datetime, updated_datetime)
     VALUES (?, ?, NOW(), NOW())`,
    [stageName, description || null]
  );
  return {
    stage_id: result.insertId,
    stage_name: stageName,
    description: description || null,
  };
}

// Update a college journey stage
export async function updateCollegeJourneyStage(
  stageId: number,
  stageName: string,
  description?: string
) {
  await query<ResultSetHeader>(
    `UPDATE master_college_journey_stage
     SET stage_name = ?, description = ?, updated_datetime = NOW()
     WHERE stage_id = ?`,
    [stageName, description || null, stageId]
  );
  return {
    stage_id: stageId,
    stage_name: stageName,
    description: description || null,
  };
}

// Delete a college journey stage
export async function deleteCollegeJourneyStage(stageId: number) {
  await query<ResultSetHeader>(
    `DELETE FROM master_college_journey_stage WHERE stage_id = ?`,
    [stageId]
  );
  return { success: true, stage_id: stageId };
}

// ============= Master Colleges Functions =============

// Get all colleges
export async function getColleges(limit = 100) {
  const safeLimit = Number(limit) || 100;
  const rows = await query<RowDataPacket[]>(
    `SELECT id, logo, name, location, info_json, created_datetime, updated_datetime
     FROM master_colleges
     ORDER BY name ASC
     LIMIT ${safeLimit}`
  );
  return rows.map((r: RowDataPacket) => ({
    id: r.id,
    logo: r.logo ? getPublicUrlForKey(r.logo) : null,
    name: r.name,
    location: r.location,
    info_json: r.info_json,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  }));
}

// Get a single college by ID
export async function getCollegeById(collegeId: number) {
  const rows = await query<RowDataPacket[]>(
    `SELECT id, logo, name, location, info_json, created_datetime, updated_datetime
     FROM master_colleges
     WHERE id = ?
     LIMIT 1`,
    [collegeId]
  );
  if (!rows || rows.length === 0) return null;
  const r = rows[0] as RowDataPacket;
  return {
    id: r.id,
    logo: r.logo ? getPublicUrlForKey(r.logo) : null,
    name: r.name,
    location: r.location,
    info_json: r.info_json,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  };
}

// Create a new college
export async function createCollege(
  name: string,
  location: string,
  logo?: string,
  info_json?: Record<string, unknown>
) {
  const result = await query<ResultSetHeader>(
    `INSERT INTO master_colleges (name, location, logo, info_json, created_datetime, updated_datetime)
     VALUES (?, ?, ?, ?, NOW(), NOW())`,
    [name, location, logo || null, info_json ? JSON.stringify(info_json) : null]
  );
  return {
    id: result.insertId,
    name,
    location,
    logo: logo ? getPublicUrlForKey(logo) : null,
  };
}

// Update a college
export async function updateCollege(
  collegeId: number,
  name: string,
  location: string,
  logo?: string,
  info_json?: Record<string, unknown>
) {
  await query<ResultSetHeader>(
    `UPDATE master_colleges
     SET name = ?, location = ?, logo = ?, info_json = ?, updated_datetime = NOW()
     WHERE id = ?`,
    [
      name,
      location,
      logo || null,
      info_json ? JSON.stringify(info_json) : null,
      collegeId,
    ]
  );
  return {
    id: collegeId,
    name,
    location,
    logo: logo ? getPublicUrlForKey(logo) : null,
  };
}

// Delete a college
export async function deleteCollege(collegeId: number) {
  await query<ResultSetHeader>(`DELETE FROM master_colleges WHERE id = ?`, [
    collegeId,
  ]);
  return { success: true, id: collegeId };
}

// ============= Master Counselor Service Functions =============

// Get all counselor services
export async function getCounselorServices(limit = 100) {
  const safeLimit = Number(limit) || 100;
  const rows = await query<RowDataPacket[]>(
    `SELECT service_id, service_name, created_datetime, updated_datetime
     FROM master_counselor_service
     ORDER BY service_name ASC
     LIMIT ${safeLimit}`
  );
  return rows.map((r: RowDataPacket) => ({
    service_id: r.service_id,
    service_name: r.service_name,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  }));
}

// Get a single counselor service by ID
export async function getCounselorServiceById(serviceId: number) {
  const rows = await query<RowDataPacket[]>(
    `SELECT service_id, service_name, created_datetime, updated_datetime
     FROM master_counselor_service
     WHERE service_id = ?
     LIMIT 1`,
    [serviceId]
  );
  if (!rows || rows.length === 0) return null;
  const r = rows[0] as RowDataPacket;
  return {
    service_id: r.service_id,
    service_name: r.service_name,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  };
}

// Create a new counselor service
export async function createCounselorService(serviceName: string) {
  const result = await query<ResultSetHeader>(
    `INSERT INTO master_counselor_service (service_name, created_datetime, updated_datetime)
     VALUES (?, NOW(), NOW())`,
    [serviceName]
  );
  return {
    service_id: result.insertId,
    service_name: serviceName,
  };
}

// Update a counselor service
export async function updateCounselorService(
  serviceId: number,
  serviceName: string
) {
  await query<ResultSetHeader>(
    `UPDATE master_counselor_service
     SET service_name = ?, updated_datetime = NOW()
     WHERE service_id = ?`,
    [serviceName, serviceId]
  );
  return {
    service_id: serviceId,
    service_name: serviceName,
  };
}

// Delete a counselor service
export async function deleteCounselorService(serviceId: number) {
  await query<ResultSetHeader>(
    `DELETE FROM master_counselor_service WHERE service_id = ?`,
    [serviceId]
  );
  return { success: true, service_id: serviceId };
}

// ============= Master Communication Preference Functions =============

// Get all communication preferences
export async function getCommunicationPreferences(limit = 100) {
  const safeLimit = Number(limit) || 100;
  const rows = await query<RowDataPacket[]>(
    `SELECT preference_id, preference_name, created_datetime, updated_datetime
     FROM master_communication_preference
     ORDER BY preference_name ASC
     LIMIT ${safeLimit}`
  );
  return rows.map((r: RowDataPacket) => ({
    preference_id: r.preference_id,
    preference_name: r.preference_name,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  }));
}

// Get a single communication preference by ID
export async function getCommunicationPreferenceById(preferenceId: number) {
  const rows = await query<RowDataPacket[]>(
    `SELECT preference_id, preference_name, created_datetime, updated_datetime
     FROM master_communication_preference
     WHERE preference_id = ?
     LIMIT 1`,
    [preferenceId]
  );
  if (!rows || rows.length === 0) return null;
  const r = rows[0] as RowDataPacket;
  return {
    preference_id: r.preference_id,
    preference_name: r.preference_name,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  };
}

// Create a new communication preference
export async function createCommunicationPreference(preferenceName: string) {
  const result = await query<ResultSetHeader>(
    `INSERT INTO master_communication_preference (preference_name, created_datetime, updated_datetime)
     VALUES (?, NOW(), NOW())`,
    [preferenceName]
  );
  return {
    preference_id: result.insertId,
    preference_name: preferenceName,
  };
}

// Update a communication preference
export async function updateCommunicationPreference(
  preferenceId: number,
  preferenceName: string
) {
  await query<ResultSetHeader>(
    `UPDATE master_communication_preference
     SET preference_name = ?, updated_datetime = NOW()
     WHERE preference_id = ?`,
    [preferenceName, preferenceId]
  );
  return {
    preference_id: preferenceId,
    preference_name: preferenceName,
  };
}

// Delete a communication preference
export async function deleteCommunicationPreference(preferenceId: number) {
  await query<ResultSetHeader>(
    `DELETE FROM master_communication_preference WHERE preference_id = ?`,
    [preferenceId]
  );
  return { success: true, preference_id: preferenceId };
}

// ============= Master Easy Apply Functions =============

// Get all easy apply entries
export async function getEasyApplies(limit = 100) {
  const safeLimit = Number(limit) || 100;
  const rows = await query<RowDataPacket[]>(
    `SELECT id, name, is_active, created_datetime, updated_datetime
     FROM master_easy_apply
     ORDER BY name ASC
     LIMIT ${safeLimit}`
  );
  return rows.map((r: RowDataPacket) => ({
    id: r.id,
    name: r.name,
    is_active: r.is_active === 1 || r.is_active === true ? 1 : 0,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  }));
}

// Get a single easy apply by ID
export async function getEasyApplyById(id: number) {
  const rows = await query<RowDataPacket[]>(
    `SELECT id, name, is_active, created_datetime, updated_datetime
     FROM master_easy_apply
     WHERE id = ?
     LIMIT 1`,
    [id]
  );
  if (!rows || rows.length === 0) return null;
  const r = rows[0] as RowDataPacket;
  return {
    id: r.id,
    name: r.name,
    is_active: r.is_active === 1 || r.is_active === true ? 1 : 0,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  };
}

// Create a new easy apply entry
export async function createEasyApply(
  name: string,
  isActive: boolean | number = 1
) {
  const val = isActive ? 1 : 0;
  const result = await query<ResultSetHeader>(
    `INSERT INTO master_easy_apply (name, is_active, created_datetime, updated_datetime)
     VALUES (?, ?, NOW(), NOW())`,
    [name, val]
  );
  return {
    id: result.insertId,
    name,
    is_active: val,
  };
}

// Update an easy apply entry
export async function updateEasyApply(
  id: number,
  name: string,
  isActive: boolean | number = 1
) {
  const val = isActive ? 1 : 0;
  await query<ResultSetHeader>(
    `UPDATE master_easy_apply
     SET name = ?, is_active = ?, updated_datetime = NOW()
     WHERE id = ?`,
    [name, val, id]
  );
  return {
    id,
    name,
    is_active: val,
  };
}

// Delete an easy apply entry
export async function deleteEasyApply(id: number) {
  await query<ResultSetHeader>(`DELETE FROM master_easy_apply WHERE id = ?`, [
    id,
  ]);
  return { success: true, id };
}

// ============= Master Field of Study Functions =============

export async function getFieldsOfStudy(limit = 100) {
  const safeLimit = Number(limit) || 100;
  const rows = await query<RowDataPacket[]>(
    `SELECT field_id, field_name, created_datetime, updated_datetime
     FROM master_field_of_study
     ORDER BY field_name ASC
     LIMIT ${safeLimit}`
  );
  return rows.map((r: RowDataPacket) => ({
    field_id: r.field_id,
    field_name: r.field_name,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  }));
}

export async function getFieldOfStudyById(fieldId: number) {
  const rows = await query<RowDataPacket[]>(
    `SELECT field_id, field_name, created_datetime, updated_datetime
     FROM master_field_of_study
     WHERE field_id = ?
     LIMIT 1`,
    [fieldId]
  );
  if (!rows || rows.length === 0) return null;
  const r = rows[0] as RowDataPacket;
  return {
    field_id: r.field_id,
    field_name: r.field_name,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  };
}

export async function createFieldOfStudy(fieldName: string) {
  const result = await query<ResultSetHeader>(
    `INSERT INTO master_field_of_study (field_name, created_datetime, updated_datetime)
     VALUES (?, NOW(), NOW())`,
    [fieldName]
  );
  return {
    field_id: result.insertId,
    field_name: fieldName,
  };
}

export async function updateFieldOfStudy(fieldId: number, fieldName: string) {
  await query<ResultSetHeader>(
    `UPDATE master_field_of_study
     SET field_name = ?, updated_datetime = NOW()
     WHERE field_id = ?`,
    [fieldName, fieldId]
  );
  return {
    field_id: fieldId,
    field_name: fieldName,
  };
}

export async function deleteFieldOfStudy(fieldId: number) {
  await query<ResultSetHeader>(
    `DELETE FROM master_field_of_study WHERE field_id = ?`,
    [fieldId]
  );
  return { success: true, field_id: fieldId };
}

// ============= Master Flag Functions =============

export async function getFlags(limit = 100) {
  const safeLimit = Number(limit) || 100;
  const rows = await query<RowDataPacket[]>(
    `SELECT flag_id, content, is_active
     FROM master_flag
     ORDER BY content ASC
     LIMIT ${safeLimit}`
  );
  return rows.map((r: RowDataPacket) => ({
    flag_id: r.flag_id,
    content: r.content,
    is_active: r.is_active === 1 || r.is_active === true ? 1 : 0,
  }));
}

export async function getFlagById(flagId: number) {
  const rows = await query<RowDataPacket[]>(
    `SELECT flag_id, content, is_active
     FROM master_flag
     WHERE flag_id = ?
     LIMIT 1`,
    [flagId]
  );
  if (!rows || rows.length === 0) return null;
  const r = rows[0] as RowDataPacket;
  return {
    flag_id: r.flag_id,
    content: r.content,
    is_active: r.is_active === 1 || r.is_active === true ? 1 : 0,
  };
}

export async function createFlag(
  content: string,
  isActive: boolean | number = 1
) {
  const val = isActive ? 1 : 0;
  const result = await query<ResultSetHeader>(
    `INSERT INTO master_flag (content, is_active)
     VALUES (?, ?)`,
    [content, val]
  );
  return {
    flag_id: result.insertId,
    content,
    is_active: val,
  };
}

export async function updateFlag(
  flagId: number,
  content: string,
  isActive: boolean | number = 1
) {
  const val = isActive ? 1 : 0;
  await query<ResultSetHeader>(
    `UPDATE master_flag
     SET content = ?, is_active = ?
     WHERE flag_id = ?`,
    [content, val, flagId]
  );
  return {
    flag_id: flagId,
    content,
    is_active: val,
  };
}

export async function deleteFlag(flagId: number) {
  await query<ResultSetHeader>(`DELETE FROM master_flag WHERE flag_id = ?`, [
    flagId,
  ]);
  return { success: true, flag_id: flagId };
}

// ============= Master Funding Plan Functions =============

export async function getFundingPlans(limit = 100) {
  const safeLimit = Number(limit) || 100;
  const rows = await query<RowDataPacket[]>(
    `SELECT plan_id, plan_name, description, created_datetime, updated_datetime
     FROM master_funding_plan
     ORDER BY plan_name ASC
     LIMIT ${safeLimit}`
  );
  return rows.map((r: RowDataPacket) => ({
    plan_id: r.plan_id,
    plan_name: r.plan_name,
    description: r.description,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  }));
}

export async function getFundingPlanById(planId: number) {
  const rows = await query<RowDataPacket[]>(
    `SELECT plan_id, plan_name, description, created_datetime, updated_datetime
     FROM master_funding_plan
     WHERE plan_id = ?
     LIMIT 1`,
    [planId]
  );
  if (!rows || rows.length === 0) return null;
  const r = rows[0] as RowDataPacket;
  return {
    plan_id: r.plan_id,
    plan_name: r.plan_name,
    description: r.description,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  };
}

export async function createFundingPlan(
  planName: string,
  description?: string
) {
  const result = await query<ResultSetHeader>(
    `INSERT INTO master_funding_plan (plan_name, description, created_datetime, updated_datetime)
     VALUES (?, ?, NOW(), NOW())`,
    [planName, description || null]
  );
  return {
    plan_id: result.insertId,
    plan_name: planName,
    description: description || null,
  };
}

export async function updateFundingPlan(
  planId: number,
  planName: string,
  description?: string
) {
  await query<ResultSetHeader>(
    `UPDATE master_funding_plan
     SET plan_name = ?, description = ?, updated_datetime = NOW()
     WHERE plan_id = ?`,
    [planName, description || null, planId]
  );
  return {
    plan_id: planId,
    plan_name: planName,
    description: description || null,
  };
}

export async function deleteFundingPlan(planId: number) {
  await query<ResultSetHeader>(
    `DELETE FROM master_funding_plan WHERE plan_id = ?`,
    [planId]
  );
  return { success: true, plan_id: planId };
}

// ============= Master School Functions =============

export async function getSchools(limit = 100) {
  const safeLimit = Number(limit) || 100;
  const rows = await query<RowDataPacket[]>(
    `SELECT school_id, school_name, address, city, state, created_datetime, updated_datetime
     FROM master_school
     ORDER BY school_name ASC
     LIMIT ${safeLimit}`
  );
  return rows.map((r: RowDataPacket) => ({
    school_id: r.school_id,
    school_name: r.school_name,
    address: r.address,
    city: r.city,
    state: r.state,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  }));
}

export async function getSchoolById(schoolId: number) {
  const rows = await query<RowDataPacket[]>(
    `SELECT school_id, school_name, address, city, state, created_datetime, updated_datetime
     FROM master_school
     WHERE school_id = ?
     LIMIT 1`,
    [schoolId]
  );
  if (!rows || rows.length === 0) return null;
  const r = rows[0] as RowDataPacket;
  return {
    school_id: r.school_id,
    school_name: r.school_name,
    address: r.address,
    city: r.city,
    state: r.state,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  };
}

export async function createSchool(
  schoolName: string,
  address: string,
  city: string,
  state: string
) {
  const result = await query<ResultSetHeader>(
    `INSERT INTO master_school (school_name, address, city, state, created_datetime, updated_datetime)
     VALUES (?, ?, ?, ?, NOW(), NOW())`,
    [schoolName, address, city, state]
  );
  return {
    school_id: result.insertId,
    school_name: schoolName,
    address,
    city,
    state,
  };
}

export async function updateSchool(
  schoolId: number,
  schoolName: string,
  address: string,
  city: string,
  state: string
) {
  await query<ResultSetHeader>(
    `UPDATE master_school
     SET school_name = ?, address = ?, city = ?, state = ?, updated_datetime = NOW()
     WHERE school_id = ?`,
    [schoolName, address, city, state, schoolId]
  );
  return {
    school_id: schoolId,
    school_name: schoolName,
    address,
    city,
    state,
  };
}

export async function deleteSchool(schoolId: number) {
  await query<ResultSetHeader>(
    `DELETE FROM master_school WHERE school_id = ?`,
    [schoolId]
  );
  return { success: true, school_id: schoolId };
}

// ============= Master States Functions =============

export async function getStates(limit = 100) {
  const safeLimit = Number(limit) || 100;
  const rows = await query<RowDataPacket[]>(
    `SELECT id, name, is_active, created_datetime, updated_datetime
     FROM master_states
     ORDER BY name ASC
     LIMIT ${safeLimit}`
  );
  return rows.map((r: RowDataPacket) => ({
    id: r.id,
    name: r.name,
    is_active: r.is_active === 1 || r.is_active === true ? 1 : 0,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  }));
}

export async function getStateById(id: number) {
  const rows = await query<RowDataPacket[]>(
    `SELECT id, name, is_active, created_datetime, updated_datetime
     FROM master_states
     WHERE id = ?
     LIMIT 1`,
    [id]
  );
  if (!rows || rows.length === 0) return null;
  const r = rows[0] as RowDataPacket;
  return {
    id: r.id,
    name: r.name,
    is_active: r.is_active === 1 || r.is_active === true ? 1 : 0,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  };
}

export async function createState(
  name: string,
  isActive: boolean | number = 1
) {
  const val = isActive ? 1 : 0;
  const result = await query<ResultSetHeader>(
    `INSERT INTO master_states (name, is_active, created_datetime, updated_datetime)
     VALUES (?, ?, NOW(), NOW())`,
    [name, val]
  );
  return {
    id: result.insertId,
    name,
    is_active: val,
  };
}

export async function updateState(
  id: number,
  name: string,
  isActive: boolean | number = 1
) {
  const val = isActive ? 1 : 0;
  await query<ResultSetHeader>(
    `UPDATE master_states
     SET name = ?, is_active = ?, updated_datetime = NOW()
     WHERE id = ?`,
    [name, val, id]
  );
  return {
    id,
    name,
    is_active: val,
  };
}

export async function deleteState(id: number) {
  await query<ResultSetHeader>(`DELETE FROM master_states WHERE id = ?`, [id]);
  return { success: true, id };
}

// ============= Master Underrepresented Identities Functions =============

export async function getUnderrepresentedIdentities(limit = 100) {
  const safeLimit = Number(limit) || 100;
  const rows = await query<RowDataPacket[]>(
    `SELECT id, name, is_active, created_datetime, updated_datetime
     FROM master_underrepresented_identities
     ORDER BY name ASC
     LIMIT ${safeLimit}`
  );
  return rows.map((r: RowDataPacket) => ({
    id: r.id,
    name: r.name,
    is_active: r.is_active === 1 || r.is_active === true ? 1 : 0,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  }));
}

export async function getUnderrepresentedIdentityById(id: number) {
  const rows = await query<RowDataPacket[]>(
    `SELECT id, name, is_active, created_datetime, updated_datetime
     FROM master_underrepresented_identities
     WHERE id = ?
     LIMIT 1`,
    [id]
  );
  if (!rows || rows.length === 0) return null;
  const r = rows[0] as RowDataPacket;
  return {
    id: r.id,
    name: r.name,
    is_active: r.is_active === 1 || r.is_active === true ? 1 : 0,
    created_datetime: r.created_datetime,
    updated_datetime: r.updated_datetime,
  };
}

export async function createUnderrepresentedIdentity(
  name: string,
  isActive: boolean | number = 1
) {
  const val = isActive ? 1 : 0;
  const result = await query<ResultSetHeader>(
    `INSERT INTO master_underrepresented_identities (name, is_active, created_datetime, updated_datetime)
     VALUES (?, ?, NOW(), NOW())`,
    [name, val]
  );
  return {
    id: result.insertId,
    name,
    is_active: val,
  };
}

export async function updateUnderrepresentedIdentity(
  id: number,
  name: string,
  isActive: boolean | number = 1
) {
  const val = isActive ? 1 : 0;
  await query<ResultSetHeader>(
    `UPDATE master_underrepresented_identities
     SET name = ?, is_active = ?, updated_datetime = NOW()
     WHERE id = ?`,
    [name, val, id]
  );
  return {
    id,
    name,
    is_active: val,
  };
}

export async function deleteUnderrepresentedIdentity(id: number) {
  await query<ResultSetHeader>(
    `DELETE FROM master_underrepresented_identities WHERE id = ?`,
    [id]
  );
  return { success: true, id };
}
