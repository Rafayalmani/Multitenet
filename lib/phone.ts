// Normalize phone number to standard E.164 (+923001234567 for Pakistan)
export function normalizePhone(raw: string): string {
  let cleaned = raw.replace(/[^\d+]/g, "");

  if (!cleaned) return "";

  if (cleaned.startsWith("+")) {
    return cleaned;
  }

  // Pakistan local format starting with 03xx
  if (cleaned.startsWith("03")) {
    return `+92${cleaned.slice(1)}`;
  }

  // Without plus: 923xx
  if (cleaned.startsWith("92")) {
    return `+${cleaned}`;
  }

  return `+${cleaned}`;
}

export function toWhatsAppDigits(raw?: string | null): string {
  if (!raw) return "";
  return normalizePhone(raw).replace(/[^\d]/g, "");
}
