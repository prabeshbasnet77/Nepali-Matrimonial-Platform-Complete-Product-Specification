import { query } from "./index";

async function main() {
  console.log("Ensuring database schema & seed data...");
  const users = await query<{ cnt: string }>("SELECT COUNT(*)::text AS cnt FROM users");
  const profiles = await query<{ cnt: string }>("SELECT COUNT(*)::text AS cnt FROM member_profiles");
  console.log(`Ready! Users: ${users.rows[0]?.cnt}, Profiles: ${profiles.rows[0]?.cnt}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
