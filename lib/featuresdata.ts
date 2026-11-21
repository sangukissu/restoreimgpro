
import { FEATURE_CREDIT_COSTS, PRO_PLAN, STARTER_PLAN } from "@/lib/pricing";
import { DASHBOARD_CTA, PRIVACY_COPY } from "@/lib/site-copy";

export interface FeaturePageData {
  slug: string;
  /** Short seasonal block below the examples. Does not touch the page title. */
  seasonalNote?: {
    title: readonly [string, string];
    body: string;
    links: readonly { href: string; label: string }[];
  };
  parentBreadcrumb?: {
    name: string;
    href: string;
  };
  meta: {
    title: string;
    description: string;
    keywords: string[];
    ogImage?: string;
  };
  hero: {
    h1: string;
    heading: {
      primary: string;
      secondary: string;
    };
    subheadline: string;
    ctaText: string;
    ctaHref?: string;
    trustBadge: string;
    trustHighlights?: string[];
    images?: {
      inputs: string[];
      output: string;
    };
  };
  qualityAnalysis?: {
    heading: string;
    subheading: string;
    features: {
      title: string;
      description: string;
    }[];
    visuals: {
      title?: string;
      inputs: {
        src: string;
        label: string;
        sublabel?: string;
        badge?: string;
        aspectRatio?: "4/3" | "3/4" | "1/1" | "16/9";
      }[];
      output: {
        src: string;
        label: string;
        sublabel?: string;
        badge?: string;
        poster?: string;
        aspectRatio?: "4/3" | "3/4" | "1/1" | "16/9";
        tags?: string[];
      };
    };
    relatedLink?: { lead: string; label: string; href: string };
  };
  scenarios?: {
    heading: string;
    subheading: string;
    items: {
      title: string;
      description: string;
      tag?: string;
      tips: string;
    }[];
  };
  photoGuide?: {
    heading: string;
    subheading: string;
    dos: { title: string; desc: string }[];
    donts: { title: string; desc: string }[];
  };
  ethicsNotice?: {
    heading: string;
    subheading: string;
    points: { title: string; description: string }[];
  };
  comparisonMatrix?: {
    heading: string;
    subheading: string;
    options: {
      name: string;
      badge?: string;
      isCurrent?: boolean;
      bestFor: string;
      inputsNeeded: string;
      cost: string;
      href?: string;
    }[];
  };
  showcaseCaptions: {
    beforeLabel: string;
    afterLabel: string;
    caption: string;
  }[];
  howItWorks: {
    heading: string;
    subheading: string;
    steps: {
      step: number;
      title: string;
      description: string;
    }[];
  };
  benefits: {
    heading: string;
    subheading: string;
    items: {
      title: string;
      description: string;
      icon: string;
    }[];
  };
  faq: {
    question: string;
    answer: string;
  }[];
}

export const featuresData: Record<string, FeaturePageData> = {

  "add-deceased-loved-one-to-photo": {
    slug: "/features/add-deceased-loved-one-to-photo",
    seasonalNote: {
      title: ["Thinking about", "Christmas?"],
      body: "If you're thinking about Christmas, we've written a gentler guide for that time of year.",
      links: [{ href: "/christmas-memorial-family-photo", label: "A Christmas family picture that includes someone you miss" }],
    },
    parentBreadcrumb: {
      name: "Add Person to Photo",
      href: "/add-person-to-photo",
    },
    meta: {
      title: "Add a Deceased Loved One to a Photo with AI",
      description: "Add one deceased loved one to an existing family, wedding, or group photo. Upload the original scene and one clear solo reference; BringBack matches placement, scale, lighting, and shadows.",
      keywords: [
        "add deceased loved one to photo",
        "add deceased loved one to wedding photo",
        "add passed family member to portrait",
        "add late parent to photo",
        "insert deceased relative in family picture",
        "add loved one who passed away to photo",
        "memorial family photo addition"
      ],
    },
    hero: {
      h1: "Add a Deceased Loved One to a Family Photo",
      heading: {
        primary: "Respectfully add a deceased loved one",
        secondary: "to an existing family photo"
      },
      subheadline: "Honor their memory by bringing them into a cherished moment. Upload your existing family or wedding photo and one clear solo reference portrait—our AI carefully harmonizes lighting, scale, perspective, and shadows.",
      ctaText: "Add Loved One to Photo",
      ctaHref: DASHBOARD_CTA.addPerson,
      trustBadge: "Memorial Keepsakes",
      trustHighlights: [
        "2 credits per portrait run",
        "No recurring subscription required",
        "Private account storage",
        "Zero general model training"
      ]
    },
    qualityAnalysis: {
      heading: "Realistic Memorial Harmonization, Not a Cut-and-Paste Sticker",
      subheading: "Seamlessly adding a late family member to an existing scene requires spatial calculation. Rather than a flat cutout, BringBack analyzes room geometry, ambient light, eye-lines, and contact shadows so they look naturally present.",
      features: [
        {
          title: "Directional Relighting & Ambient Warmth",
          description: "Analyzes primary light direction (windows, lamps, outdoor sun) in your base scene and relights your loved one's face and clothing to match identical color temperature and shadow falloff."
        },
        {
          title: "Proportional Scale & Eye-Line Depth",
          description: "Measures 3D spatial depth of the room and surrounding relatives. Sizes and angles the person so they sit or stand at true physical scale rather than appearing oversized or floating."
        },
        {
          title: "Natural Contact Shadows & Grounding",
          description: "Generates realistic contact shadows beneath seating, onto sofa fabric, or across adjoining shoulders and floors, firmly rooting them in the physical environment."
        },
        {
          title: "Strict Facial Likeness Preservation",
          description: "Protects natural facial geometry, bone structure, and characteristic smile from synthetic hallucination, ensuring immediate, emotional recognition by family members."
        }
      ],
      visuals: {
        title: "Memorial Scene Harmonization",
        inputs: [
          {
            src: "/base-family-photo.webp",
            label: "Base Family Photo",
            aspectRatio: "4/3"
          },
          {
            src: "/girl-portrait-reference.webp",
            label: "Solo Portrait",
            aspectRatio: "3/4"
          }
        ],
        output: {
          src: "/harmonized-family-portrait.webp",
          label: "Harmonized Family Portrait",
          aspectRatio: "4/3"
        }
      }
    },
    photoGuide: {
      heading: "Source Photo Guidelines: Getting the Best Memorial Result",
      subheading: "AI harmonization relies directly on the visual quality of your inputs. Following these photo selection principles prevents awkward results and delivers a natural portrait.",
      dos: [
        {
          title: "Upload a clear, front-facing reference photo",
          desc: "Photos where eyes, facial structure, and smile are crisp and unobstructed yield the strongest, most authentic likeness."
        },
        {
          title: "Match posture and eye level where possible",
          desc: "If the base scene shows people sitting on a sofa, a seated or mid-torso reference photo integrates far more naturally than a standing full-body shot."
        },
        {
          title: "Restore damaged or faded photos first",
          desc: "If your only photo of your loved one is torn, faded, or in vintage black & white, run it through our Old Photo Restoration tool first before inserting it into a modern color photo."
        },
        {
          title: "Provide natural room in the base scene",
          desc: "Choose an existing group photo with open space—an empty chair, sofa cushion, or natural standing gap between relatives."
        }
      ],
      donts: [
        {
          title: "Don't upload a group photo as the reference",
          desc: "The reference photo must feature exactly one person. If other people are present, crop the image tightly around your loved one before uploading."
        },
        {
          title: "Avoid sunglasses, heavy shadows, or strong filters",
          desc: "Accessories covering the eyes or intense social media beauty filters obscure facial landmarks and reduce likeness accuracy."
        },
        {
          title: "Don't use extreme conflicting camera angles",
          desc: "A reference portrait taken from a severe bird's-eye overhead angle will look disorienting when placed into an eye-level group shot."
        },
        {
          title: "Don't rely on tiny, pixelated crops",
          desc: "A 100-pixel crop enlarged from a distant party snapshot lacks sufficient facial detail for a high-definition, printable keepsake."
        }
      ]
    },
    showcaseCaptions: [
      {
        beforeLabel: "Separate Photos",
        afterLabel: "Harmonized Photo",
        caption: "Adding a late father into a daughter's wedding portrait, matching outdoor ceremony lighting and posture.",
      },
      {
        beforeLabel: "Separate Photos",
        afterLabel: "Harmonized Photo",
        caption: "Placing a late grandparent naturally into an existing family holiday snapshot.",
      },
    ],
    howItWorks: {
      // Question-intent H2 + 40–60 word direct answer: the passage AI Overviews quote.
      heading: "How to Add a Deceased Loved One to a Photo",
      subheading: `Upload the existing family, wedding, or group photo as the base scene, then one clear solo photo of your loved one. Choose where they should stand or sit, and BringBack matches their scale, lighting, color, and shadows to the scene. Review the likeness in your private dashboard before downloading. Each run uses ${FEATURE_CREDIT_COSTS.addPerson.credits} credits.`,
      steps: [
        {
          step: 1,
          title: "Upload Existing Photo & Solo Portrait",
          description: "Select your existing family or wedding photo as the base scene, and upload exactly one clear, solo reference photo of your loved one.",
        },
        {
          step: 2,
          title: "Position & AI Harmonization",
          description: "Choose where they should be placed. Our AI harmonizes perspective, scale, lighting direction, and shadows to naturally integrate them.",
        },
        {
          step: 3,
          title: "Review & High-Res Download",
          description: "Review the composite in your private dashboard. If you're happy with the likeness, download your high-resolution keepsake.",
        },
      ]
    },
    benefits: {
      heading: "A Deeply Meaningful Tribute",
      subheading: "Honoring a loved one is more than just editing a photo. It's about preserving their presence in your family's story.",
      items: [
        {
          title: "A gift for the days that miss them most",
          description: "Weddings, milestone anniversaries, and holidays are when an absence is felt hardest. A portrait with everyone together gives the family something to treasure.",
          icon: "Heart",
        },
        {
          title: "Restore damaged photos first",
          description: "If your only photo of a loved one is damaged, torn, or faded, run it through our Old Photo Restoration tool first. Starting with a clear face yields a far stronger likeness.",
          icon: "Palette",
        },
        {
          title: "Dignified, Natural Results",
          description: "We avoid the cut-and-paste look. The AI calculates realistic depth, contact shadows, and color tones for a respectful tribute.",
          icon: "Image",
        },
      ]
    },
    faq: [
      {
        question: "Can I add a deceased loved one if their photo is black and white?",
        answer: "If your existing base photo is in color, we recommend restoring or colorizing the vintage black-and-white portrait first using our restoration tools for the best color match. If both photos are black and white, BringBack automatically harmonizes contrast, tones, and film grain.",
      },
      {
        question: "Will it really look like them?",
        answer: "BringBack preserves facial structure from your reference photo, but compositing is an AI interpretation rather than an original photograph. Likeness is strongest from a clear, front-facing source. Compare the result carefully against your original in your private dashboard before printing or sharing.",
      },
      {
        question: "Is it free to add a deceased loved one to a photo?",
        answer: `No. BringBack has no free tier or free trial. Each run uses ${FEATURE_CREDIT_COSTS.addPerson.credits} credits, and the smallest pack is ${STARTER_PLAN.priceDisplay} for ${STARTER_PLAN.credits} credits, which covers ${Math.floor(STARTER_PLAN.credits / FEATURE_CREDIT_COSTS.addPerson.credits)} attempts. Credits are a one-time purchase that never expires, there is no subscription, and purchases are covered by a 30-day money-back guarantee.`,
      },
      {
        question: "Is there an app for adding a deceased loved one to a photo?",
        answer: "You don't need to install one. BringBack runs in the browser on iPhone, Android, and desktop: open it in Safari or Chrome, pick both photos from your camera roll, and save the finished image back to your phone. Nothing to download, and nothing keeps billing you afterwards.",
      },
      {
        question: "What if the old photo is low quality or blurry?",
        answer: "We strongly recommend restoring damaged, scratched, or blurry photos first with our Old Photo Restoration tool. Providing a clear reference image gives the AI the best possible facial details to preserve identity.",
      },
      {
        question: "How do I ensure the scale and placement look correct?",
        answer: "Our AI analyzes the depth and perspective of the existing scene to size the person proportionally. You can also specify placement instructions (such as standing next to the bride or seated on a sofa).",
      },
      {
        question: "Can I add multiple deceased family members?",
        answer: "The Add Person tool accepts exactly one reference photo containing one person per run. To add multiple relatives to an existing photo, run the tool sequentially. If you want to create an entirely new group portrait from multiple separate pictures, use our AI Family Portrait tool instead.",
      },
      {
        question: "Will the lighting match if the photos were taken decades apart?",
        answer: "Yes. The AI analyzes the direction and color temperature of the light in your base photo and adjusts the reference subject to match, adding realistic highlights and contact shadows.",
      },
      {
        question: "Are my memorial photos kept private?",
        answer: PRIVACY_COPY.faq,
      },
      {
        question: "Looking to add someone who is not deceased?",
        answer: "If you simply want to add an absent relative, friend, or coworker who missed a group shot or wedding, head over to our main Add Person to Photo tool.",
      },
    ]
  },

  "animate-deceased-loved-one-photo": {
    slug: "/features/animate-deceased-loved-one-photo",
    seasonalNote: {
      title: ["Prefer a still memorial", "portrait instead?"],
      body: "Video isn't the right choice for every photo or every grieving family. If a quiet printed keepsake feels gentler, you can include them in a still family photo or restore their original portrait instead.",
      links: [
        { href: "/features/add-deceased-loved-one-to-photo", label: "Add a deceased loved one to a still family photo" },
        { href: "/christmas-memorial-family-photo", label: "Include someone you miss in a Christmas photo" },
        { href: "/old-photo-restoration", label: "Restore their original photograph first" },
      ],
    },
    parentBreadcrumb: {
      name: "AI Photo Animation",
      href: "/ai-photo-animation",
    },
    meta: {
      title: "Animate a Photo of a Deceased Loved One Respectfully",
      description: "Bring a photo of a deceased loved one to life with subtle, dignified AI motion—a soft blink or gentle smile. Pay once, no subscription.",
      ogImage: "/videos/thumbs/warm-gaze.webp",
      keywords: [
        "animate photo of deceased loved one",
        "bring deceased loved one photo to life",
        "animate photo of passed loved one",
        "bring loved ones back to life photo",
        "memorial photo animation",
        "animate old photo of deceased parent",
        "respectful ai photo animation",
      ],
    },
    hero: {
      h1: "Animate a Photo of a Deceased Loved One Respectfully",
      heading: {
        primary: "Animate a photo of a deceased loved one",
        secondary: "with quiet, respectful motion",
      },
      subheadline: "Turn one clear portrait into a gentle five-second silent clip—a soft blink, a subtle smile, or a calm nod. Restrained motion stays close to the face you remember, with no subscription and private preview before sharing.",
      ctaText: "Animate a Memorial Photo",
      ctaHref: DASHBOARD_CTA.animate,
      trustBadge: "Restrained Memorial Animation",
      trustHighlights: [
        `${FEATURE_CREDIT_COSTS.animate.credits} credits per 5-second clip`,
        "Silent MP4 — no synthetic voice",
        "Private preview before sharing",
        "Zero public AI model training",
      ],
    },
    qualityAnalysis: {
      heading: "Subtle, dignified motion—never a gimmicky filter",
      subheading: "Family members notice the smallest shift in a familiar face. Rather than exaggerated head turns, singing, or puppet filters, BringBack offers restrained presets built around calm eye blinks, gentle breathing, and soft warmth.",
      features: [
        {
          title: "Restrained memorial presets",
          description: "Start with Peaceful Presence, Subtle Blink + Head Tilt, or Soft Nod for formal portraits, or Gentle Smile and Warm Gaze when the original expression already carries warmth.",
        },
        {
          title: "Restore damaged prints first",
          description: "Motion stretches existing creases, fading, and blur. Repairing an old portrait first (1 credit) gives the animation engine crisp facial landmarks before adding movement.",
        },
        {
          title: "Silent five-second MP4",
          description: "BringBack never fabricates a voice or adds background music. You get a clean, watermark-free silent video that respects the person's real memory.",
        },
        {
          title: "Private review before sharing",
          description: "AI reconstructs plausible motion from a single still frame—it is an interpretation, not footage. Watch every clip privately first before deciding whether to share it with family.",
        },
      ],
      visuals: {
        title: "Restore First, Then Add Quiet Motion",
        inputs: [
          {
            src: "/torn-restored.webp",
            label: "Restored Vintage Portrait",
            aspectRatio: "4/3",
          },
        ],
        output: {
          src: "/videos/warm-gaze.mp4",
          poster: "/videos/thumbs/warm-gaze.webp",
          label: "Warm Gaze — Five-Second Silent Animation",
          aspectRatio: "4/3",
        },
      },
      relatedLink: {
        lead: "Unsure which movement feels right for a solemn portrait?",
        label: "Read our subtle vs. exaggerated animation guide",
        href: "/guides/subtle-vs-exaggerated-animation",
      },
    },
    photoGuide: {
      heading: "Choosing the right portrait for a memorial animation",
      subheading: "The single biggest factor in keeping your loved one recognizable is the clarity and expression of the starting photograph.",
      dos: [
        {
          title: "Match the preset to their natural expression",
          desc: "If the photo is a solemn studio or military portrait, choose Peaceful Presence, Soft Nod, or Subtle Blink + Head Tilt instead of forcing a smile.",
        },
        {
          title: "Restore worn, creased, or blurry prints first",
          desc: "If their only surviving photo is scratched or faded, run our 1-credit Old Photo Restoration tool first so facial detail is clean before motion starts.",
        },
        {
          title: "Use a clear, front-facing portrait",
          desc: "Sharp eyes, clear lighting, and a subject facing toward the camera keep facial geometry steady across all five seconds.",
        },
        {
          title: "Preview privately before surprising relatives",
          desc: "Seeing a late parent or grandparent move can be deeply emotional. Check the clip yourself—and ask close family before playing it at a gathering.",
        },
      ],
      donts: [
        {
          title: "Avoid wide waves or speaking presets on formal portraits",
          desc: "Large gestures force the AI to invent unseen teeth, ears, or background pixels, which quickly triggers the uncanny valley.",
        },
        {
          title: "Do not animate heavy tears across the eyes or mouth",
          desc: "Physical damage sitting right over facial landmarks will warp unnaturally once the face moves. Always repair damage first.",
        },
        {
          title: "Skip tiny crops from distant group snapshots",
          desc: "When a face is small or pixelated, AI has to invent missing features, increasing the chance of identity drift.",
        },
        {
          title: "Avoid sunglasses or heavy shadows over the eyes",
          desc: "Restrained animation relies on natural eye movement and blinking; hidden eyes leave the model guessing.",
        },
      ],
    },
    showcaseCaptions: [
      {
        beforeLabel: "Restored Still",
        afterLabel: "Quiet Motion",
        caption: "A restored 1950s portrait given subtle eye movement and calm warmth with the Warm Gaze preset.",
      },
      {
        beforeLabel: "Vintage Portrait",
        afterLabel: "Gentle Smile",
        caption: "A soft smile and natural blink prepared for a private family keepsake or digital frame.",
      },
    ],
    howItWorks: {
      heading: "How to animate a photo of a deceased loved one",
      subheading: `Upload one clear, front-facing portrait—restoring any scratches or blur first (1 credit)—then select a restrained motion preset such as Peaceful Presence, Subtle Blink + Head Tilt, or Warm Gaze. BringBack creates a five-second silent MP4 video (${FEATURE_CREDIT_COSTS.animate.credits} credits) you review privately before downloading or sharing.`,
      steps: [
        {
          step: 1,
          title: "Start with a clean portrait",
          description: "Upload a clear JPG, PNG, or WebP photo of your loved one. If the print is faded, torn, or soft, restore it first (1 credit) so facial features stay sharp.",
        },
        {
          step: 2,
          title: "Pick a calm, respectful preset",
          description: "Select from nine named presets—starting with Peaceful Presence, Subtle Blink + Head Tilt, Soft Nod, or Warm Gaze for the most natural memorial look.",
        },
        {
          step: 3,
          title: "Review privately & save MP4",
          description: "Inspect every second against the original photograph in your private dashboard before downloading the watermark-free HD MP4.",
        },
      ],
    },
    benefits: {
      heading: "Built with restraint for meaningful memories",
      subheading: "No forced cheer, no synthetic voices, and no recurring subscription tied to a moment of grief.",
      items: [
        {
          title: "Digital frames & quiet keepsakes",
          description: "Load a gentle five-second MP4 onto an Aura, Skylight, or Frameo digital picture frame, or keep it privately on your phone to revisit on anniversaries.",
          icon: "Heart",
        },
        {
          title: "Memorial tribute slideshows",
          description: "Add one calm moving portrait into a celebration-of-life slideshow without exaggerated gestures or distracting cartoon transitions.",
          icon: "History",
        },
        {
          title: "Pay once, keep control",
          description: "Buy a one-time credit pack with no auto-renewing membership. Results stay in My Media while you use your account, and you can delete them anytime.",
          icon: "Shield",
        },
      ],
    },
    faq: [
      {
        question: "Is it okay to animate a photo of someone who has passed away?",
        answer: "That is a deeply personal choice. Many families find comfort seeing a gentle blink or warm expression on a restored portrait, while others prefer keeping a still photograph. Always review the clip privately first and consider checking with close relatives before sharing it at a family gathering or memorial service.",
      },
      {
        question: "Which animation preset is most respectful for a memorial photo?",
        answer: "For solemn or formal portraits, start with Peaceful Presence, Soft Nod, or Subtle Blink + Head Tilt. When the original photo already shows a warm expression, Warm Gaze or Gentle Smile usually feels most natural. Avoid Smile + Wave or Gentle Talking on formal tributes.",
      },
      {
        question: "Will the animated photo still look like my loved one?",
        answer: "AI photo animation reconstructs plausible motion from a single still frame—it is an interpretation, not real video footage. Clear, front-facing portraits with restrained presets preserve likeness best, though eyes or mouth shape can still shift slightly. Always compare the video directly to your original print before sharing.",
      },
      {
        question: "Does BringBack add a voice or make them speak?",
        answer: "No. Every BringBack animation is a silent five-second MP4 clip. We do not clone or simulate anyone's voice.",
      },
      {
        question: "Should I restore an old or faded photo before animating it?",
        answer: "Yes. Motion exaggerates cracks, dust, stains, and blur. Running Old Photo Restoration first (1 credit) clears damage so the animation model tracks clean eyes and facial structure.",
      },
      {
        question: "How much does it cost to animate a memorial photo?",
        answer: `Each animation uses ${FEATURE_CREDIT_COSTS.animate.credits} credits. Because BringBack has no subscription, you buy a one-time pack: ${PRO_PLAN.name} (${PRO_PLAN.priceDisplay} / ${PRO_PLAN.credits} credits = up to 2 animations) or Family Pack ($24.99 / 60 credits = up to 6 animations, or a mix of restorations and animations). The $4.99 Starter pack (4 credits) covers restorations and still portraits but not animation.`,
      },
      {
        question: "Are memorial photos kept private?",
        answer: PRIVACY_COPY.faq,
      },
      {
        question: "Can I add a deceased loved one to a still family photo instead of making a video?",
        answer: "Yes. If you would rather create a printed keepsake portrait than a moving clip, use our Add a Deceased Loved One to a Photo tool (2 credits) to place them naturally into an existing family or wedding photograph.",
      },
    ],
  },
};
