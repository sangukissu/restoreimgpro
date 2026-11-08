/** Ready wording for each kind of Christmas. Never pre-fills a name someone hasn't typed. */
export type Occasion = { id: string; label: string; greetings: string[]; lines: string[]; notes: string[] }

export const OCCASIONS: Occasion[] = [
  {
    id: "classic",
    label: "A classic Christmas",
    greetings: ["Merry Christmas", "Season's Greetings", "Peace, Love & Joy", "Merry & Bright", "Joy to the World", "Warmest Wishes"],
    lines: [
      "Wishing you a season full of warmth and a new year full of good news.",
      "May your home be full of laughter this Christmas.",
      "With love from our family to yours.",
    ],
    notes: [
      "We've been thinking of you this Christmas, and hoping the year has been kind to you.",
      "Another year gone, and so much to be thankful for. You're a big part of that.",
    ],
  },
  {
    id: "apart",
    label: "Family far apart",
    greetings: ["Together in Spirit", "Wish You Were Here", "Home for Christmas", "All of Us, Together", "Miles Apart, Close at Heart"],
    lines: [
      "Different cities, one family. Thinking of you this Christmas.",
      "However far apart we are, this is what home looks like.",
      "We couldn't all be in one place, so we made one picture.",
    ],
    notes: [
      "The table won't be the same without you this year. Save us a call on Christmas morning.",
      "Distance is only geography. We'll see you soon, and until then, Merry Christmas.",
    ],
  },
  {
    id: "baby",
    label: "A new baby",
    greetings: ["Our First Christmas", "One More Stocking", "And Then There Were More", "Baby's First Noël"],
    lines: [
      "The best gift we ever got arrived this year.",
      "Very little sleep. Enormous joy. Merry Christmas.",
      "One more stocking to fill this year.",
    ],
    notes: ["Life looks very different this year, and we wouldn't change a thing. Come and meet the newest member of the family."],
  },
  {
    id: "married",
    label: "Newly married",
    greetings: ["Our First Christmas Married", "Mr & Mrs Merry", "Love Actually Is", "Happily Ever After Christmas"],
    lines: ["Our first Christmas as a family of two.", "New name, same terrible carol singing."],
    notes: ["Thank you for being part of our biggest year. Here's to many more Christmases together."],
  },
  {
    id: "funny",
    label: "Something funny",
    greetings: ["Family Survives Another Year", "Nobody Cried in This Photo", "We Look Great, Don't We", "Tolerable Tidings", "Yes, We Still Like Each Other"],
    lines: ["This took eleven attempts and one bribe.", "Everyone is smiling. Nobody is allowed to ask how.", "Please admire the one photo where everybody blinked at different times."],
    notes: ["This is the one photo we all agreed on. Merry Christmas, and please don't ask about the others."],
  },
  {
    id: "faith",
    label: "Faith and blessing",
    greetings: ["O Holy Night", "Glory to God in the Highest", "Emmanuel", "Peace on Earth", "Blessed Christmas"],
    lines: ["For unto us a child is born.", "May the peace of Christ fill your home this season.", "Wishing you the hope and joy of the first Christmas."],
    notes: ["We're keeping you in our prayers this Christmas, and giving thanks for you."],
  },
  {
    id: "remember",
    label: "Remembering someone",
    greetings: ["Always With Us", "Keeping a Place for You", "Forever in Our Hearts", "Remembering You This Christmas"],
    lines: ["There is a space at our table, and in every one of us.", "Thinking of you today and always.", "Love doesn't end. It just learns a new way to be."],
    notes: ["It's a different kind of Christmas this year. We're holding each other a little closer, and we're so glad to have you."],
  },
  {
    id: "home",
    label: "Greetings from home",
    greetings: ["Maligayang Pasko", "Merry Christmas from Kerala", "Feliz Navidad", "God Jul", "Joyeux Noël", "Christmas Down Under"],
    lines: ["Sending all the warmth of home to wherever you are this year.", "From our corner of the world to yours."],
    notes: ["It wouldn't feel like Christmas without thinking of everyone back home."],
  },
]

export function occasionById(id: string) {
  return OCCASIONS.find((occasion) => occasion.id === id) ?? OCCASIONS[0]
}
