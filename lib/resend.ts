import { Resend } from "resend"
import { lazy } from "@/lib/lazy"

export const resend = lazy(() => new Resend(process.env.RESEND_API_KEY))
