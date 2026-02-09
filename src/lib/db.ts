// Get a single counselor's full profile by user_id
export async function getCounselorProfile(userId: number) {
  const rows = await query<RowDataPacket[]>(
    `SELECT u.user_id, u.email_id, u.is_blocked, u.created_datetime as user_created_datetime, u.updated_datetime as user_updated_datetime,
            ur.role,
            up.first_name, up.last_name, up.state, up.city, up.phone_number, up.image_url,
            cp.role_title, cp.school_id, cp.services_id, cp.communication_prefer_id, cp.created_datetime as cp_created_datetime, cp.updated_datetime as cp_updated_datetime
     FROM users u
     LEFT JOIN user_roles ur ON u.user_id = ur.user_id
     LEFT JOIN user_profiles up ON u.user_id = up.user_id
     LEFT JOIN counselor_profiles cp ON u.user_id = cp.user_id
     WHERE u.user_id = ?
     LIMIT 1`,
    [userId]
  );
  if (!rows || rows.length === 0) return null;
  const r: any = rows[0];
  // Resolve services (could be JSON array or single id)
  let serviceNames: string[] = [];
  if (r.services_id) {
    try {
      let ids: any[] = [];
      if (typeof r.services_id === "string" && r.services_id.startsWith("[")) {
        ids = JSON.parse(r.services_id);
      } else {
        ids = [String(r.services_id)];
      }
      if (Array.isArray(ids) && ids.length > 0) {
        const placeholders = ids.map(() => "?").join(",");
        const services = await query<RowDataPacket[]>(
          `SELECT service_name FROM master_counselor_service WHERE service_id IN (${placeholders})`,
          ids.map((v: string | number) => Number(v))
        );
        serviceNames = services.map((s: any) => s.service_name);
      }
    } catch (e) {
      // ignore parsing errors
    }
  }

  // Resolve school details if available
  let schoolName: string | null = null;
  let schoolInfo: any = null;
  if (r.school_id) {
    try {
      const schools = await query<RowDataPacket[]>(
        `SELECT school_name, address, city, state FROM master_school WHERE school_id = ? LIMIT 1`,
        [Number(r.school_id)]
      );
      if (schools && schools.length > 0) {
        schoolInfo = schools[0];
        schoolName = schoolInfo.school_name;
      }
    } catch (e) {
      // ignore
    }
  }

  // Resolve communication preference
  let communicationPreferenceName: string | null = null;
  if (r.communication_prefer_id) {
    try {
      // handle if stored as JSON array or single id
      let prefIds: any[] = [];
      if (
        typeof r.communication_prefer_id === "string" &&
        r.communication_prefer_id.startsWith("[")
      ) {
        prefIds = JSON.parse(r.communication_prefer_id);
      } else {
        prefIds = [String(r.communication_prefer_id)];
      }
      if (prefIds.length > 0) {
        // prefer the first preference for display
        const firstId = Number(prefIds[0]);
        const prefs = await query<RowDataPacket[]>(
          `SELECT preference_name FROM master_communication_preference WHERE preference_id = ? LIMIT 1`,
          [firstId]
        );
        if (prefs && prefs.length > 0)
          communicationPreferenceName = prefs[0].preference_name;
      }
    } catch (e) {
      // ignore
    }
  }

  return {
    user_id: r.user_id,
    email_id: r.email_id,
    is_blocked: r.is_blocked,
    role: r.role,
    first_name: r.first_name,
    last_name: r.last_name,
    state: r.state,
    city: r.city,
    phone_number: r.phone_number,
    image_url: r.image_url,
    role_title: r.role_title,
    school_id: r.school_id,
    school_name: schoolName,
    school_details: schoolInfo,
    services_id: r.services_id,
    service_names: serviceNames.join(", "),
    communication_prefer_id: r.communication_prefer_id,
    communication_preference_name: communicationPreferenceName,
    created_datetime: r.cp_created_datetime || r.user_created_datetime,
    updated_datetime: r.cp_updated_datetime || r.user_updated_datetime,
  };
}
// Get counselors joined with their profile. Limit controls number of rows returned.
export async function getCounselors(limit = 100) {
  const safeLimit = Number(limit) || 100;
  const rows = await query<RowDataPacket[]>(
    `SELECT u.user_id, u.email_id, u.is_blocked, up.first_name, up.last_name, up.state, up.city, up.phone_number, up.image_url, up.created_datetime
     FROM users u
     JOIN user_roles ur ON u.user_id = ur.user_id AND ur.role = 'COUNSELOR'
     LEFT JOIN user_profiles up ON u.user_id = up.user_id
     ORDER BY up.created_datetime DESC
     LIMIT ${safeLimit}`
  );
  return rows.map((r: any) => ({
    user_id: r.user_id,
    email_id: r.email_id,
    is_blocked: r.is_blocked,
    first_name: r.first_name,
    last_name: r.last_name,
    state: r.state,
    city: r.city,
    phone_number: r.phone_number,
    image_url: r.image_url,
    created_datetime: r.created_datetime,
  }));
}
import mysql, { Pool, RowDataPacket, ResultSetHeader } from "mysql2/promise";

declare global {
  // eslint-disable-next-line no-var
  var __mysqlPool: Pool | undefined;
}

function createPool(): Pool {
  return mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    waitForConnections: true,
    // Smaller default pool to avoid exhausting MySQL max_connections in dev
    connectionLimit: Number(process.env.DB_CONN_LIMIT || 5),
    queueLimit: 0,
  });
}

const pool: Pool = global.__mysqlPool || (global.__mysqlPool = createPool());

export async function query<
  T extends RowDataPacket[] | ResultSetHeader = RowDataPacket[]
>(sql: string, params?: unknown[]): Promise<T> {
  const start = Date.now();
  try {
    const [rows] = await pool.execute<T>(sql, params);
    const duration = Date.now() - start;
    if (process.env.DEBUG_DB === "1" || process.env.DEBUG_DB === "true") {
      console.log("db query", {
        sql,
        duration,
        rows: Array.isArray(rows) ? (rows as unknown[]).length : 0,
      });
    }
    return rows;
  } catch (err: any) {
    // Handle common 'Too many connections' error by surfacing a clearer message
    if (
      err &&
      (err.code === "ER_CON_COUNT_ERROR" ||
        err.message?.includes("Too many connections"))
    ) {
      console.error(
        "Database connection error - Too many connections. Consider increasing DB max_connections or reducing pool size.",
        err
      );
    }
    throw err;
  }
}

export default pool;

// Get user by email, including roles
export async function getUserByEmail(email: string) {
  const users = await query<RowDataPacket[]>(
    `SELECT u.*, ur.role FROM users u
     LEFT JOIN user_roles ur ON u.user_id = ur.user_id
     WHERE u.email_id = ? LIMIT 1`,
    [email]
  );
  if (users.length === 0) return null;
  const user = users[0];
  return {
    user_id: user.user_id,
    email_id: user.email_id,
    password: user.password,
    is_blocked: user.is_blocked,
    is_verified: user.is_verified,
    time_offset: user.time_offset,
    created_datetime: user.created_datetime,
    updated_datetime: user.updated_datetime,
    role: user.role,
  };
}

// Get recent users with their role, limited by `limit`
export async function getRecentUsers(limit = 5) {
  const safeLimit = Number(limit) || 5;
  const rows = await query<RowDataPacket[]>(
    `SELECT u.user_id, u.email_id, u.is_blocked, u.is_verified, u.created_datetime, ur.role
     FROM users u
     LEFT JOIN user_roles ur ON u.user_id = ur.user_id
     ORDER BY u.created_datetime DESC
     LIMIT ${safeLimit}`
  );
  return rows.map((r: any) => ({
    user_id: r.user_id,
    email_id: r.email_id,
    is_blocked: r.is_blocked,
    is_verified: r.is_verified,
    created_datetime: r.created_datetime,
    role: r.role,
  }));
}

// Return total number of users
export async function getTotalUsers() {
  const rows = await query<RowDataPacket[]>(
    `SELECT COUNT(*) as cnt FROM users`
  );
  const r: any = rows[0] || { cnt: 0 };
  return Number(r.cnt) || 0;
}

// Return count of users for a given role
export async function getRoleCount(role: string) {
  const rows = await query<RowDataPacket[]>(
    `SELECT COUNT(*) as cnt FROM user_roles WHERE role = ?`,
    [role]
  );
  const r: any = rows[0] || { cnt: 0 };
  return Number(r.cnt) || 0;
}

// Get students joined with their profile. Limit controls number of rows returned.
export async function getStudents(limit = 100) {
  const safeLimit = Number(limit) || 100;
  const rows = await query<RowDataPacket[]>(
    `SELECT u.user_id, u.email_id, u.is_blocked, up.first_name, up.last_name, up.state, up.city, up.phone_number, up.field_of_study, up.academic_interests, up.image_url, up.created_datetime
     FROM users u
     JOIN user_roles ur ON u.user_id = ur.user_id AND ur.role = 'STUDENT'
     LEFT JOIN user_profiles up ON u.user_id = up.user_id
     ORDER BY up.created_datetime DESC
     LIMIT ${safeLimit}`
  );
  return rows.map((r: any) => ({
    user_id: r.user_id,
    email_id: r.email_id,
    is_blocked: r.is_blocked,
    first_name: r.first_name,
    last_name: r.last_name,
    state: r.state,
    city: r.city,
    phone_number: r.phone_number,
    field_of_study: r.field_of_study,
    academic_interests: r.academic_interests,
    image_url: r.image_url,
    created_datetime: r.created_datetime,
  }));
}

// Get a single student's full profile by user_id
export async function getStudentProfile(userId: number) {
  const rows = await query<RowDataPacket[]>(
    `SELECT u.user_id, u.email_id, u.is_blocked, u.created_datetime as user_created_datetime, u.updated_datetime as user_updated_datetime,
            ur.role,
            up.first_name, up.last_name, up.state, up.city, up.address, up.latitude, up.longitude, up.country_code, up.phone_number,
            up.academic_interests AS up_academic_interests, up.field_of_study, up.image_url, up.bio AS up_bio, up.created_datetime AS up_created_datetime, up.updated_datetime AS up_updated_datetime,
            sp.gender AS sp_gender, sp.dob AS sp_dob, sp.school_name, sp.school_address, sp.school_city, sp.school_state, sp.current_grade_level, sp.qualification_status, sp.high_school_graduation_date, sp.is_first_gen_student, sp.gpa, sp.academic_interest_ids, sp.tests_completed, sp.funding_plan_id, sp.college_journey_stage_ids, sp.created_datetime AS sp_created_datetime, sp.updated_datetime AS sp_updated_datetime
     FROM users u
     LEFT JOIN user_roles ur ON u.user_id = ur.user_id
     LEFT JOIN user_profiles up ON u.user_id = up.user_id
     LEFT JOIN student_profiles sp ON u.user_id = sp.user_id
     WHERE u.user_id = ?
     LIMIT 1`,
    [userId]
  );
  if (!rows || rows.length === 0) return null;
  const r: any = rows[0];

  // Parse academic_interest_ids and fetch interest names from master_academic_interest
  let interest_names: string[] = [];
  if (r.academic_interest_ids) {
    try {
      const idArray = JSON.parse(r.academic_interest_ids);
      if (Array.isArray(idArray) && idArray.length > 0) {
        const placeholders = idArray.map(() => "?").join(",");
        const interests = await query<RowDataPacket[]>(
          `SELECT interest_name FROM master_academic_interest WHERE interest_id IN (${placeholders})`,
          idArray.map((id: string) => Number(id))
        );
        interest_names = interests.map((i: any) => i.interest_name);
      }
    } catch (e) {
      // If parsing fails, leave interest_names empty
    }
  }

  // Parse college_journey_stage_ids and fetch stage names from master_college_journey_stage
  let stage_names: string[] = [];
  if (r.college_journey_stage_ids) {
    try {
      let idArray: any[] = [];
      // Handle both JSON array format ["1","2"] and plain number format "1"
      if (
        typeof r.college_journey_stage_ids === "string" &&
        r.college_journey_stage_ids.startsWith("[")
      ) {
        idArray = JSON.parse(r.college_journey_stage_ids);
      } else {
        // If it's a plain number or string, convert to array
        idArray = [String(r.college_journey_stage_ids)];
      }

      if (Array.isArray(idArray) && idArray.length > 0) {
        const placeholders = idArray.map(() => "?").join(",");
        const stages = await query<RowDataPacket[]>(
          `SELECT stage_name FROM master_college_journey_stage WHERE stage_id IN (${placeholders})`,
          idArray.map((id: string | number) => Number(id))
        );
        stage_names = stages.map((s: any) => s.stage_name);
      }
    } catch (e) {
      // If parsing fails, leave stage_names empty
      // eslint-disable-next-line no-console
      console.log("Error parsing college_journey_stage_ids:", e);
    }
  }

  // Parse funding_plan_id and fetch plan names from master_funding_plan
  let plan_names: string[] = [];
  if (r.funding_plan_id) {
    try {
      let idArray: any[] = [];
      // Handle both JSON array format ["1","2"] and plain number format "1"
      if (
        typeof r.funding_plan_id === "string" &&
        r.funding_plan_id.startsWith("[")
      ) {
        idArray = JSON.parse(r.funding_plan_id);
      } else {
        // If it's a plain number or string, convert to array
        idArray = [String(r.funding_plan_id)];
      }

      if (Array.isArray(idArray) && idArray.length > 0) {
        const placeholders = idArray.map(() => "?").join(",");
        const plans = await query<RowDataPacket[]>(
          `SELECT plan_name FROM master_funding_plan WHERE plan_id IN (${placeholders})`,
          idArray.map((id: string | number) => Number(id))
        );
        plan_names = plans.map((p: any) => p.plan_name);
      }
    } catch (e) {
      // If parsing fails, leave plan_names empty
      // eslint-disable-next-line no-console
      console.log("Error parsing funding_plan_id:", e);
    }
  }

  return {
    user_id: r.user_id,
    email_id: r.email_id,
    is_blocked: r.is_blocked,
    role: r.role,
    // prefer user_profiles values, fall back to student_profiles when appropriate
    first_name: r.first_name,
    last_name: r.last_name,
    state: r.state || r.sp_state,
    city: r.city || r.sp_city,
    address: r.address || r.school_address,
    latitude: r.latitude,
    longitude: r.longitude,
    country_code: r.country_code,
    phone_number: r.phone_number,
    // academic interests: prefer user_profiles' `academic_interests`, otherwise use fetched interest names
    academic_interests:
      r.up_academic_interests ||
      interest_names.join(", ") ||
      r.academic_interest_ids,
    field_of_study: r.field_of_study,
    image_url: r.image_url,
    bio: r.up_bio || r.bio,
    // student / student_profiles specific
    gender: r.sp_gender ?? r.gender,
    dob: r.sp_dob ?? r.dob,
    school_name: r.school_name,
    school_address: r.school_address,
    school_city: r.school_city,
    school_state: r.school_state,
    current_grade_level: r.current_grade_level,
    qualification_status: r.qualification_status,
    high_school_graduation_date: r.high_school_graduation_date,
    is_first_gen_student: r.is_first_gen_student,
    gpa: r.gpa,
    academic_interest_ids: r.academic_interest_ids,
    interest_names: interest_names.join(", "),
    tests_completed: r.tests_completed,
    funding_plan_id: r.funding_plan_id,
    plan_names: plan_names.join(", "),
    college_journey_stage_ids: r.college_journey_stage_ids,
    stage_names: stage_names.join(", "),
    // timestamps: prefer profile timestamps, then student profile, then user
    created_datetime:
      r.up_created_datetime || r.sp_created_datetime || r.user_created_datetime,
    updated_datetime:
      r.up_updated_datetime || r.sp_updated_datetime || r.user_updated_datetime,
  };
}
