import { db, pool } from "../src/db/index";
import { adminActivityLogs, profiles } from "../src/db/schema";


async function main() {
  const userId = process.argv[2];

  if (!userId || !/^user_[A-Za-z0-9]+$/.test(userId)) {
    console.error("Usage: pnpm admin:grant user_xxxxxxxxxxxxxxxxx");
    console.error("Pass a verified Clerk user ID. Do not use an email address.");
    process.exit(1);
  }

  const secret = process.env.CLERK_SECRET_KEY;
  if (!secret) {
    console.error("CLERK_SECRET_KEY is not set in .env.local.");
    process.exit(1);
  }

  const response = await fetch(`https://api.clerk.com/v1/users/${userId}`, {
    headers: { Authorization: `Bearer ${secret}` },
  });

  if (!response.ok) {
    console.error(`Clerk rejected the user lookup with HTTP ${response.status}.`);
    process.exit(1);
  }

  const user = (await response.json()) as {
    id: string;
    first_name?: string | null;
    last_name?: string | null;
    username?: string | null;
    image_url?: string | null;
    primary_email_address_id?: string | null;
    email_addresses?: Array<{ id: string; email_address: string }>;
  };

  const email =
    user.email_addresses?.find((item) => item.id === user.primary_email_address_id)
      ?.email_address ??
    user.email_addresses?.[0]?.email_address ??
    null;
  const displayName =
    [user.first_name, user.last_name].filter(Boolean).join(" ") ||
    user.username ||
    email?.split("@")[0] ||
    "TosDer SuperAdmin";

  const [profile] = await db
    .insert(profiles)
    .values({
      id: user.id,
      email,
      displayName,
      avatarUrl: user.image_url ?? null,
      bio: "",
      role: "super_admin",
      status: "active",
    })
    .onConflictDoUpdate({
      target: profiles.id,
      set: {
        email,
        displayName,
        avatarUrl: user.image_url ?? null,
        role: "super_admin",
        status: "active",
        suspendedAt: null,
        suspensionReason: null,
        updatedAt: new Date(),
      },
    })
    .returning();

  await db.insert(adminActivityLogs).values({
    adminId: null,
    adminName: "system",
    action: "user.bootstrap_super_admin",
    resourceType: "profile",
    resourceId: profile.id,
    description: `Granted initial SuperAdmin access to ${profile.displayName} (${profile.email ?? "no email"}).`,
  });

  console.log(`SuperAdmin granted to ${profile.displayName} (${profile.id}).`);
  console.log("Open /admin/sign-in and sign in with this Clerk account.");
  await pool.end();
}

main().catch(async (error) => {
  console.error(error);
  await pool.end();
  process.exit(1);
});
