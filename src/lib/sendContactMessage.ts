export type ContactPayload = {
  name: string;
  email: string;
  message: string;
  website: string;
  source?: "ask-emir";
};

export type ContactResult =
  | { ok: true }
  | {
      ok: false;
      reason: "rate-limit" | "invalid" | "server" | "network";
      message?: string;
    };

/**
 * Sends a message through /api/contact and never throws.
 * The status is checked before the body, because a platform-level response
 * (for example a 429 from the firewall) may not contain JSON.
 */
export async function sendContactMessage(
  payload: ContactPayload
): Promise<ContactResult> {
  let response: Response;
  try {
    response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    return { ok: false, reason: "network" };
  }

  if (response.ok) return { ok: true };
  if (response.status === 429) return { ok: false, reason: "rate-limit" };

  let message: string | undefined;
  try {
    const data: unknown = await response.json();
    if (data && typeof data === "object" && "error" in data) {
      const error = (data as { error: unknown }).error;
      if (typeof error === "string") message = error;
    }
  } catch {
    // Not JSON: the caller shows its own message.
  }

  return {
    ok: false,
    reason: response.status === 400 ? "invalid" : "server",
    message,
  };
}
