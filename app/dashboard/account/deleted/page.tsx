import Link from "next/link"

export const metadata = {
  title: "Account deleted",
}

export default function AccountDeletedPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-[520px] flex-col items-center justify-center px-4 pb-32 text-center">
      <h1 className="!text-[30px] !leading-[1.12] !tracking-[-0.03em] sm:!text-[36px]">Your account is gone.</h1>
      <p className="mt-4 text-pretty !text-[15.5px] !leading-[1.55] !text-ink-5">
        Every memory, every credit and every receipt tied to your profile has
        been removed. The only thing we kept is a single, anonymized record
        that the deletion happened, for legal reasons and not for marketing.
      </p>
      <p className="mt-4 !text-[14.5px] !leading-[1.5] !text-ink-6">
        If you ever want to come back, you are welcome to start fresh.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-[15px] font-medium text-white outline-none transition-colors hover:bg-[color-mix(in_srgb,var(--primary)_88%,black)] focus-visible:ring-[3px] focus-visible:ring-primary/35"
      >
        Return to home
      </Link>
    </div>
  )
}
