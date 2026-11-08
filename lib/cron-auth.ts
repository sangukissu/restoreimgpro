/**
 * Vercel Cron sends the configured CRON_SECRET as `Authorization: Bearer <CRON_SECRET>`. The
 * `x-vercel-cron-secret` header is also accepted for manual runs. With no secret set, nothing runs.
 */
export function isAuthorizedCronRequest(request: Request): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const authHeader = request.headers.get("authorization") || ""
  const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : ""
  const altHeader = request.headers.get("x-vercel-cron-secret") || ""
  return bearer === secret || altHeader === secret
}
