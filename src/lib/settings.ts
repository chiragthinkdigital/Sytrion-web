import type mysql from "mysql2/promise";
import pool, { ensureSettingsTable } from "./db";

const CAREER_PAGE_ENABLED_KEY = "career_page_enabled";

export async function getCareerPageEnabled(): Promise<boolean> {
  try {
    await ensureSettingsTable();
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      "SELECT setting_value FROM app_settings WHERE setting_key = ?",
      [CAREER_PAGE_ENABLED_KEY]
    );
    if (rows.length === 0) return true;
    return String(rows[0].setting_value) === "1";
  } catch (err) {
    console.error("Unable to read career page setting:", err);
    return true;
  }
}

export async function setCareerPageEnabled(enabled: boolean): Promise<void> {
  await ensureSettingsTable();
  const value = enabled ? "1" : "0";
  await pool.execute(
    "INSERT INTO app_settings (setting_key, setting_value) VALUES (?, ?) " +
      "ON DUPLICATE KEY UPDATE setting_value = ?",
    [CAREER_PAGE_ENABLED_KEY, value, value]
  );
}
