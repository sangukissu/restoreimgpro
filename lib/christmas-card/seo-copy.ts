import type { FAQItem } from "@/lib/feature-faqs"
import { CARD_CATALOG } from "./catalog"

export const CARD_MAKER_URL = "https://bringback.pro/christmas-card-maker"
export const CARD_MAKER_TITLE = "Free Christmas Card Maker With Your Own Photo"
export const CARD_MAKER_DESCRIPTION =
  "Make a Christmas card from your family photo, free and with no sign-up. Choose from 17 original designs, change the words, then print it or send it on WhatsApp."

export const CARD_MAKER_ANSWER = `To make a Christmas card from your own photo, add one family photo, choose one of ${CARD_CATALOG.length} designs, and change the words. When it looks right, download a 5×7 print file or a picture to send on WhatsApp. It's free, you don't need an account, and your photos stay on your device.`

export const CARD_STEPS = [
  {
    title: "Add your photo",
    text: "Choose one clear family photo. If you've never all been in the same picture, All on One Tree takes a separate photo of each person, up to eight.",
    image: "/separate-family-portrait-combined.jpg",
    alt: "A family photo ready to go on a Christmas card",
  },
  {
    title: "Pick a card and make it yours",
    text: "Your photo appears on every design straight away, so you choose from the real thing. Drag it into place, try other colours, and write your own words or use ours.",
    image: "/christmas-cards/step-choose.webp",
    alt: "Three Christmas card designs showing the same family photo",
  },
  {
    title: "Print it or send it",
    text: "Download a PDF to order prints, 5×7 pictures for a photo counter, or a picture of the card to send on WhatsApp. There's a space on the back for a personal note.",
    image: "/christmas-cards/step-finish.webp",
    alt: "A finished Christmas card ready to send to family",
  },
]

export const CARD_OCCASIONS = [
  {
    id: "par-avion",
    title: "When the family is spread across the world",
    text: "Par Avion turns your photo into a postage stamp, postmarked from your own town. It's made for the brother in Dubai and the grandparents back home.",
  },
  {
    id: "all-on-one-tree",
    title: "When you've never all been in one photo",
    text: "All on One Tree needs just one photo of each person. Up to eight people become baubles on the same tree, each with their name underneath.",
  },
  {
    id: "one-candle",
    title: "When someone is missing this year",
    text: "One Candle is a quiet card for a first Christmas without someone. Add their photo or leave just the candle, and write their name in your own words.",
  },
  {
    id: "family-gazette",
    title: "When the year deserves a headline",
    text: "The Family Gazette reports your year on a newspaper front page, with your own headline and stories. It's the funny Christmas card people put on the fridge.",
  },
  {
    id: "parol",
    title: "Christmas in the Philippines and Kerala",
    text: "Parol is drawn around the star lantern that hangs over Manila and on porches across Kerala. It opens with Maligayang Pasko, or any greeting you like.",
  },
  {
    id: "southern-summer",
    title: "When Christmas falls in summer",
    text: "Southern Summer swaps the snow for sun, surf and frangipani, for anyone in Australia or New Zealand having Christmas lunch in a swimsuit.",
  },
]

export const CARD_FAQS: FAQItem[] = [
  {
    question: "Is this Christmas card maker really free?",
    answer: "Yes. There are no credits to buy, no account to create and no watermark on your card. A small \"Made at bringback.pro\" line appears on the back, and you can switch it off.",
  },
  {
    question: "Are my family photos uploaded anywhere?",
    answer: "No. The card is made in your browser, so your photos stay on your device. They're saved there only so you can come back to your card, and Start over removes them.",
  },
  {
    question: "What size is the card?",
    answer: "Cards are 5×7 inches. On most devices the files are 3000 × 4200 pixels, which is 600 dpi, and the PDF includes an extra 1/8 inch around every edge for printers to trim. A small photo can look soft in print, and we'll tell you if yours might.",
  },
  {
    question: "Where can I get my Christmas cards printed?",
    answer: "Any photo counter or online printer that accepts a PDF or JPG. Use the PDF for ordering online and the 5×7 pictures at a photo counter. We don't print or post cards ourselves.",
  },
  {
    question: "Can I send the card without printing it?",
    answer: "Yes. Send on WhatsApp makes a picture of your card that's ready to share. On a phone it opens your share menu, and on a computer it downloads the picture.",
  },
  {
    question: "Can I make a card if our family isn't in one photo?",
    answer: "Yes. All on One Tree uses one separate photo of each person, up to eight. If you'd rather have everyone standing together in one picture, BringBack's Christmas family photo tool can create one from separate photos.",
  },
  {
    question: "Can I write my own words or use another language?",
    answer: "Yes, every word on the card can be changed, and long messages resize to fit. The decorative lettering covers English and other Latin-alphabet languages. Other scripts, such as Hindi or Malayalam, use a plain font from your device.",
  },
  {
    question: "Which photos work best?",
    answer: "A clear, well-lit photo where every face is easy to see. JPG, PNG, WebP and iPhone HEIC files all work. If your photo is cropped awkwardly, drag it inside the card and zoom until everyone fits.",
  },
]
