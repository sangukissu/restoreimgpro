"use client"

import * as Dialog from "@radix-ui/react-dialog"
import { X } from "lucide-react"
import { H2, RING } from "@/components/admin/AdminUi"

/** Rises from the bottom on a phone, centred on a computer. Only its middle scrolls; the footer stays put. */
export function Sheet({
  open,
  onOpenChange,
  title,
  footer,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  footer?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col rounded-t-[24px] bg-surface outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom-4 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 lg:inset-auto lg:left-1/2 lg:top-1/2 lg:w-[560px] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:rounded-[24px]"
        >
          <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-4 sm:px-5">
            <Dialog.Title className={H2}>{title}</Dialog.Title>
            <Dialog.Close aria-label="Close" className={`grid size-10 place-items-center rounded-full bg-surface-2 text-ink-5 ${RING}`}>
              <X className="size-[18px]" />
            </Dialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-3 sm:px-5">{children}</div>
          {footer && <div className="px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2 sm:px-5">{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
