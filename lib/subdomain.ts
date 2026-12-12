export const RESERVED_SUBDOMAINS = new Set([
  "www",
  "app",
  "api",
  "admin",
  "dashboard",
  "login",
  "s",
  "signup",
  "store",
  "help",
  "root",
  "static",
  "support",
  "mail",
  "docs",
]);

export function slugifySubdomain(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 30);
}

export function validateSubdomain(subdomain: string): { valid: boolean; error?: string } {
  const clean = subdomain.toLowerCase().trim();

  if (!clean) {
    return { valid: false, error: "Subdomain is required" };
  }

  if (clean.length < 3 || clean.length > 30) {
    return { valid: false, error: "Subdomain must be between 3 and 30 characters" };
  }

  if (!/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(clean)) {
    return {
      valid: false,
      error: "Subdomain can only contain lowercase letters, numbers, and hyphens (cannot start or end with a hyphen)",
    };
  }

  if (RESERVED_SUBDOMAINS.has(clean)) {
    return { valid: false, error: "This subdomain is reserved. Please choose another." };
  }

  return { valid: true };
}
