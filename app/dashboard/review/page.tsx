import Link from "next/link"
import { redirect } from "next/navigation"
import { ReviewForm } from "@/components/reviews/review-form"
import { getDashboardIdentity } from "@/lib/auth/dashboard-identity"
import { REVIEW_INVITE_BODY, REVIEW_INVITE_TITLE } from "@/lib/reviews"
import { reviewPageState } from "@/lib/reviews-server"

export const metadata = {
  title: "Write a review",
  robots: { index: false, follow: false },
}

/** Where the dashboard review message leads. */
export default async function ReviewPage() {
  const user = await getDashboardIdentity()
  if (!user) redirect("/login")
  const state = await reviewPageState(user.id)

  return (
    <div className="mx-auto w-full max-w-[560px] px-4 pb-32 pt-6 sm:pt-10">
      <h1 className="!text-[30px] !leading-[1.12] !tracking-[-0.03em] sm:!text-[36px]">
        {state === "done" ? "Thank you for your review" : REVIEW_INVITE_TITLE}
      </h1>
      <p className="mt-3 text-pretty !text-[15.5px] !leading-[1.55] !text-ink-5">
        {state === "done"
          ? "We have it, and Harvansh reads every one."
          : state === "form"
            ? REVIEW_INVITE_BODY
            : "Thanks for wanting to help. We can't take a review from this account right now."}
      </p>

      {state === "form" ? (
        <div className="mt-8 rounded-[20px] bg-surface-2 p-4 sm:p-5">
          <ReviewForm source="message" />
        </div>
      ) : (
        <Link href="/dashboard" className="mt-8 inline-flex h-11 items-center rounded-full bg-ink px-5 text-[14px] font-medium text-surface">
          Back to your dashboard
        </Link>
      )}
    </div>
  )
}
