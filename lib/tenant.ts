import { cache } from "react";
import { prisma } from "./prisma";

export const getTenantBySubdomain = cache(async (subdomain: string) => {
  if (!subdomain) return null;
  return prisma.tenant.findUnique({
    where: { subdomain: subdomain.toLowerCase() },
  });
});
