import Image from "next/image"
import { CARD_CATALOG, cardPreviewSrc } from "@/lib/christmas-card/catalog"

/**
 * The card gallery as plain HTML and images: what search engines read and what people see
 * while the studio loads. It takes up the same space as the live gallery, so nothing jumps.
 */
export function StaticGallery() {
  return (
    <div id="card-studio" className="mx-auto w-full max-w-[1180px] scroll-mt-20 px-3 pb-10 sm:px-6" aria-busy="true">
      <div className="flex min-h-[132px] flex-col items-center justify-center rounded-[22px] bg-surface-2 px-4 py-5 text-center sm:min-h-[148px]">
        <div className="text-[15px] font-medium text-ink">Add your family photo</div>
        <div className="mt-1 text-[13.5px] text-ink-6">See it on every card below. It stays on this device.</div>
      </div>
      <ul className="m-0 mt-5 grid list-none grid-cols-2 gap-x-3 gap-y-6 p-0 sm:mt-7 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-9 lg:grid-cols-4">
        {CARD_CATALOG.map((card, index) => (
          <li key={card.id}>
            <span className="block overflow-hidden rounded-[6px] shadow-[0_1px_2px_rgba(30,20,10,0.14),0_14px_30px_-14px_rgba(30,20,10,0.42)]">
              <Image
                src={cardPreviewSrc(card.id)}
                alt={`${card.name} Christmas card design with a family photo`}
                width={720}
                height={1008}
                sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 270px"
                priority={index < 4}
                className="block h-auto w-full"
              />
            </span>
            <h3 className="mt-2.5 !text-[15px] !font-medium !leading-[1.3] !tracking-normal">{card.name}</h3>
            <div className="mt-0.5 text-[13.5px] leading-[1.4] text-ink-6">{card.blurb}</div>
          </li>
        ))}
      </ul>
    </div>
  )
}
