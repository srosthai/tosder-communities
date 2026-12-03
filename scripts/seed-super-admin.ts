import { db, pool } from "../src/db/index";
import { adminActivityLogs, profiles } from "../src/db/schema";

const EMAIL = process.env.SUPER_ADMIN_EMAIL ?? "superadmn@1629.com";
const PASSWORD = process.env.SUPER_ADMIN_PASSWORD;
const FIRST_NAME = "Super";
const LAST_NAME = "Admin";

type ClerkEmail = {
  id: string;
  email_address: string;
  verification?: { status?: string | null } | null;
};

type ClerkUser = {
  id: string;
  first_name?: string | null;
  last_name?: string | null;
  username?: string | null;
  image_url?: string | null;
  primary_email_address_id?: string | null;
  email_addresses?: ClerkEmail[];
};

async function clerk(
  secret: string,
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  return fetch(`https://api.clerk.com/v1${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
}

async function readError(response: Response): Promise<string> {
  const body = await response.text();
  return body.slice(0, 500) || response.statusText;
}

async function findUser(secret: string): Promise<ClerkUser | null> {
  const response = await clerk(
    secret,
    `/users?email_address=${encodeURIComponent(EMAIL)}&limit=10`,
  );
  if (!response.ok) {
    throw new Error(`Clerk user lookup failed (${response.status}): ${await readError(response)}`);
  }
  const users = (await response.json()) as ClerkUser[];
  return users[0] ?? null;
}

async function createUser(secret: string): Promise<ClerkUser> {
  const response = await clerk(secret, "/users", {
    method: "POST",
    body: JSON.stringify({
      email_address: [EMAIL],
      password: PASSWORD,
      first_name: FIRST_NAME,
      last_name: LAST_NAME,
      skip_password_checks: true,
    }),
  });
  if (!response.ok) {
    throw new Error(`Clerk user create failed (${response.status}): ${await readError(response)}`);
  }
  return (await response.json()) as ClerkUser;
}

async function setPassword(secret: string, userId: string): Promise<void> {
  const response = await clerk(secret, `/users/${userId}`, {
    method: "PATCH",
    body: JSON.stringify({
      password: PASSWORD,
      skip_password_checks: true,
      first_name: FIRST_NAME,
      last_name: LAST_NAME,
    }),
  });
  if (!response.ok) {
    throw new Error(`Clerk password update failed (${response.status}): ${await readError(response)}`);
  }
}

async function verifyEmail(secret: string, user: ClerkUser): Promise<void> {
  const email =
    user.email_addresses?.find((item) => item.email_address === EMAIL) ??
    user.email_addresses?.[0];
  if (!email) {
    throw new Error("Clerk user has no email address to verify.");
  }
  if (email.verification?.status === "verified") return;

  const response = await clerk(secret, `/email_addresses/${email.id}`, {
    method: "PATCH",
    body: JSON.stringify({ verified: true, primary: true }),
  });
  if (!response.ok) {
    throw new Error(`Clerk email verify failed (${response.status}): ${await readError(response)}`);
  }
}

async function main() {
  const secret = process.env.CLERK_SECRET_KEY;
  if (!secret) {
    console.error("CLERK_SECRET_KEY is not set in .env.local.");
    process.exit(1);
  }
  if (!PASSWORD) {
    console.error("SUPER_ADMIN_PASSWORD is not set.");
    process.exit(1);
  }

  const existing = await findUser(secret);
  const user = existing ?? (await createUser(secret));
  if (existing) await setPassword(secret, user.id);
  await verifyEmail(secret, user);

  const displayName = `${FIRST_NAME} ${LAST_NAME}`;
  const [profile] = await db
    .insert(profiles)
    .values({
      id: user.id,
      email: EMAIL,
      displayName,
      avatarUrl: user.image_url ?? null,
      bio: "",
      role: "super_admin",
      status: "active",
    })
    .onConflictDoUpdate({
      target: profiles.id,
      set: {
        email: EMAIL,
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
    action: "user.seed_super_admin",
    resourceType: "profile",
    resourceId: profile.id,
    description: `Seeded SuperAdmin ${profile.displayName} (${profile.email ?? EMAIL}).`,
  });

  console.log(
    JSON.stringify(
      {
        created: !existing,
        id: profile.id,
        email: profile.email,
        role: profile.role,
        status: profile.status,
      },
      null,
      2,
    ),
  );
  await pool.end();
}

main().catch(async (error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  await pool.end();
  process.exit(1);
});
