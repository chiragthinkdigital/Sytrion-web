import { NextResponse } from "next/server";
import type mysql from "mysql2/promise";
import { requireAdmin } from "@/lib/admin-auth";
import { buildCsv } from "@/lib/csv";
import pool, { ensureApplicationsTable, ensureJobsTable } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const fromDate = searchParams.get("from");
  const toDate = searchParams.get("to");
  const conditions: string[] = [];
  const values: string[] = [];

  if (fromDate) {
    conditions.push("a.created_at >= ?");
    values.push(fromDate + " 00:00:00");
  }
  if (toDate) {
    conditions.push("a.created_at <= ?");
    values.push(toDate + " 23:59:59");
  }

  let query = `SELECT a.*, j.title AS job_title
        FROM job_applications a
        LEFT JOIN job_openings j ON a.job_id = j.id`;
  if (conditions.length > 0) {
    query += " WHERE " + conditions.join(" AND ");
  }
  query += " ORDER BY a.created_at DESC, a.id DESC";

  try {
    await ensureJobsTable();
    await ensureApplicationsTable();

    const [rows] = await pool.execute<mysql.RowDataPacket[]>(query, values);

    const headers = [
      "ID",
      "Job ID",
      "Job Title",
      "Full Name",
      "Legal First Name",
      "Legal Middle Name",
      "Legal Last Name",
      "Gender",
      "Email",
      "Calling Code",
      "Phone",
      "Country of Residence",
      "Address Line 1",
      "Address Line 2",
      "City",
      "State/Province/Region",
      "Postal Code",
      "LinkedIn Profile",
      "Portfolio URL",
      "Impact Statement",
      "Years of Experience",
      "Current Job Title",
      "Current Employer",
      "Highest Qualification",
      "Notice Period",
      "Work Entitlement",
      "Previously Employed",
      "Disability Consent",
      "Certification Consent",
      "Resume Filename",
      "Cover Letter Filename",
      "Created At",
    ];
    const csvRows: unknown[][] = [headers];

    for (const row of rows) {
      const createdAt = row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at;
      csvRows.push([
        row.id,
        row.job_id,
        row.job_title,
        row.full_name,
        row.legal_first_name,
        row.legal_middle_name,
        row.legal_last_name,
        row.gender,
        row.email,
        row.calling_code,
        row.phone,
        row.country_residence,
        row.address_line_1,
        row.address_line_2,
        row.city,
        row.state_province_region,
        row.postal_code,
        row.linkedin_profile,
        row.portfolio_url,
        row.impact_statement,
        row.years_experience,
        row.current_job_title,
        row.current_employer,
        row.highest_qualification,
        row.notice_period,
        row.work_entitlement,
        row.previously_employed,
        row.disability_consent,
        row.certification_consent,
        row.resume_filename,
        row.cover_letter_filename,
        createdAt,
      ]);
    }

    const csvContent = buildCsv(csvRows);
    const filename = `job_applications_${fromDate || "all"}_${toDate || "all"}.csv`;

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Database error:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again later." },
      { status: 500 }
    );
  }
}
