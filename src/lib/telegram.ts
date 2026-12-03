import "server-only";

type NewAccount = {
  displayName: string;
  email: string | null;
  createdAt?: Date;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function newAccountMessage(account: NewAccount) {
  const when = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Phnom_Penh",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(account.createdAt ?? new Date());
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
  const adminLink = appUrl ? `\n<a href="${escapeHtml(appUrl)}/admin/users">Open users</a>` : "";

  return [
    "<b>New TosDer account</b>",
    `Name: ${escapeHtml(account.displayName)}`,
    `Email: ${escapeHtml(account.email || "No email yet")}`,
    `Signed up: ${escapeHtml(when)} (Phnom Penh)`,
    adminLink,
  ].filter(Boolean).join("\n");
}

export function telegramConfigStatus() {
  return {
    hasToken: Boolean(process.env.TELEGRAM_BOT_TOKEN),
    hasChatId: Boolean(process.env.TELEGRAM_CHAT_ID),
  };
}

export async function sendTelegramMessage(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    return {
      ok: false as const,
      error: "Telegram is not configured. Add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID, then restart the server.",
    };
  }

  let response: Response;
  try {
    response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(8_000),
    });
  } catch {
    return { ok: false as const, error: "Could not reach Telegram. Check the server network and try again." };
  }

  if (!response.ok) {
    let description = "Telegram rejected the message.";
    try {
      const body = await response.json() as { description?: string };
      if (body.description) description = body.description;
    } catch {
      description = `Telegram rejected the message (${response.status}).`;
    }
    return { ok: false as const, error: description };
  }
  return { ok: true as const };
}

export async function notifyNewAccount(account: NewAccount) {
  const result = await sendTelegramMessage(newAccountMessage(account));
  if (!result.ok) throw new Error(result.error);
  return true;
}

export function testNoticeMessage() {
  const when = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Phnom_Penh",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date());
  return `<b>TosDer test notification</b>\nThis is a test from the admin dashboard.\nSent: ${escapeHtml(when)} (Phnom Penh)`;
}
