// Run while old employee schema still contains password_hash, before its new migration.
require('dotenv/config');
const mariadb = require('mariadb');
async function main() {
  if (!process.env.LEGACY_EMPLOYEE_DATABASE_URL || !process.env.DATABASE_URL) throw new Error('Set LEGACY_EMPLOYEE_DATABASE_URL and DATABASE_URL (auth database)');
  const source = await mariadb.createConnection(process.env.LEGACY_EMPLOYEE_DATABASE_URL);
  const target = await mariadb.createConnection(process.env.DATABASE_URL);
  try {
    const rows = await source.query('SELECT id, password_hash FROM employees');
    await target.beginTransaction();
    for (const row of rows) {
      if (!row.password_hash) throw new Error(`Missing legacy hash: ${row.id}`);
      await target.query('INSERT INTO Account (employeeId, passwordHash) VALUES (?, ?) ON DUPLICATE KEY UPDATE employeeId = VALUES(employeeId)', [row.id, row.password_hash]);
    }
    await target.commit();
    console.log(`Imported ${rows.length} accounts. Existing auth passwords were preserved.`);
  } catch (error) { await target.rollback(); throw error; }
  finally { await source.end(); await target.end(); }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
