import { execSql, query } from "./index";

async function main() {
  console.log("Running Sajilo Milan database migrations...");
  await execSql("SELECT 1;");
  const res = await query<{ cnt: string }>("SELECT COUNT(*)::text AS cnt FROM membership_plans");
  console.log("Migrations complete. Membership plans count:", res.rows[0]?.cnt);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
