# Family portrait v4: GPT-2.6 Sunburst test prompts (Dec 2026)

Manual tests to run before any production change. Each prompt is written the way the proposed v4 compiler would emit it, so a prompt that passes here becomes a fixture for that case.

**Settings for every run:** `openai/gpt-image-2.6/sunburst/edit`, 4:3, 1792×1344, quality `high`, reasoning effort `high`. Upload the images in the order given.

**Fill-ins:** text in `[brackets]` is what the new photo check would write. Fill it in from your photos:
- Hair and face details only, no clothes, in the `Image` line.
- Clothes go in `wearing` lines, and only in preserve-mode tests.
- Expression is one of: `closed-mouth, neutral expression`, `closed-mouth smile`, `smiling with teeth showing`.

**What to score per render:** likeness per face (%), whether anyone floats or has the wrong size, whether it looks like a phone photo or a stock photo, hands and arms, and anything copied from the photos that shouldn't be there.

Run them in this order (most important first): E, F, A, B, C, G, D.

---

## Test E: studio regression, 5 adult siblings, preserve (Test 1 inputs)

**Proves:** the new matte "pro" look on a studio backdrop. Test 2 fixed the wax look by leaving the studio, so the studio itself hasn't passed yet. Studio is the default theme.

**Inputs:** the same 5 photos as Test 1.

**Slot order:** for each row, put people whose head turns toward the viewer's right on the left, frontal faces in the middle, and faces turned toward the viewer's left on the right. Keep the two white tees apart.

```
Create one new photo of these five siblings together, in front of a plain mid-grey studio paper backdrop. It should look like a plain photo from a modest local photography studio: one large soft light, true colours, matte skin with no shine or glossy highlights, and the same everyday softness and detail as the family's own photos, never sharper. No retouching or colour grading.

Reference photos, used only to know what each person looks like:
Image 1: Sister, [hair, glasses details], [expression]; wearing [verbatim top, print text, logos, jewellery].
Image 2: Sister, [hair details], [expression]; wearing [...].
Image 3: Sister, [hair details], [expression]; wearing [...].
Image 4: Sister, [hair, glasses details], [expression]; wearing [...].
Image 5: Brother, [hair, facial hair details], [expression]; wearing [a pale blue Vans t-shirt ...]. Their photo is small and soft.
Include only these five people.

The people in Images 1, 2, 3, 4 and 5 are siblings and look alike: each face belongs to its own image number, and no two faces are blended. Each person's face must match their own image exactly: the same person, never a look-alike, whatever the family calls them: face shape, eyes, nose, mouth, teeth, skin tone, age, hair, facial hair, glasses and build. Skin keeps the texture and softness of each person's own photo, with no added pores, deepened wrinkles, shine, smoothing or retouching. Where a photo is small or soft, keep that face as the photo shows it rather than inventing sharper detail.

The picture shows exactly 5 people in two rows.
Back row, standing, left to right: Image [a], Image [b], Image [c].
Front row, sitting on a low wooden bench, left to right: Image [d], Image [e].
Each person keeps the head angle and expression from their own photo; they are placed so those angles turn in toward the middle of the group. Poses are relaxed and varied, like a real family photo: people lean in a little, shoulders overlap, and hands rest on a neighbour's shoulder, in a lap or at their sides. No two people share the same pose, and every arm only reaches the person right next to it, at its real length.
One camera at eye level a few steps back, framed from just above the back row's heads to the front row's laps, so the faces fill most of the picture.
Light: one large soft light from the front-left, like a big window, with a little fill from the right; the same light falls on everyone.
Colour: neutral white balance, as an unedited camera records it: whites stay white and greys stay grey. Every person's skin keeps the exact tone of their own photo, with no warm, orange, red or pink cast.
Clothes: everyone wears exactly the clothes from their own photo, as listed above. Printed words, logos and patterns on clothes stay as they are.

This is one real photograph taken in one moment, not a collage or composite. Add no captions, text or watermark of your own.
```

---

## Test F: head angle and eye contact A/B, 7 adults, Cozy (Test 6 inputs)

**Proves:** whether sorting the seats by head angle removes the "pasted-in tilt" look, and whether asking for eye contact costs likeness.

**F1:** your exact Test 6 prompt with two changes:
1. Re-sort the slot list within each row: heads turned toward the viewer's right on the left, frontal faces in the middle, heads turned toward the viewer's left on the right. Keep the two-row split the same.
2. Add this sentence right after the slot list:

```
Each person keeps the head angle from their own photo; they are placed so those angles turn in toward the middle of the group.
```

**F2:** F1, plus this sentence straight after it:

```
Everyone's eyes look into the camera lens, without turning their head further.
```

**Score:** likeness of Images 6 and 3 (the ones whose tilt and gaze were copied) against Test 6. If F2 costs more than about 3 points of likeness on any face, eye contact stays out.

---

## Test A: parents + sleeping newborn, Cozy Living Room, restyle

**Proves:** the 28 Nov newborn fix still holds under the new phone look, tight framing and the "keep your own expression" rule.

**Inputs:** Image 1 Mom, Image 2 Dad, Image 3 a newborn, asleep, ideally lying down in the photo.

```
Create one new photo of this family together, in their own lived-in living room: a worn sofa with a throw and mismatched cushions, a lit brick fireplace off to one side of the picture, a side table with a mug and a lamp, and a framed landscape print on the wall. It should look like an ordinary, unedited photo a relative took on a phone's main camera from a few steps back: a 26mm-equivalent wide lens with small-sensor deep focus, so the room behind them stays mostly sharp with no blurred-background portrait effect, slight phone noise in the darker corners, and the same everyday softness and detail as the family's own photos, never sharper.

Reference photos, used only to know what each person looks like:
Image 1: Mom, [hair, glasses details], [expression].
Image 2: Dad, [hair, facial hair, glasses details], [expression].
Image 3: Baby, a newborn, asleep with eyes closed.
Include only these three people.

Each person's face must match their own image exactly: the same person, never a look-alike, whatever the family calls them: face shape, eyes, nose, mouth, teeth, skin tone, age, hair, facial hair, glasses and build. Skin keeps the texture and softness of each person's own photo, with no added pores, deepened wrinkles, shine, smoothing or retouching.

The picture shows exactly 3 people. Sitting side by side on the sofa, left to right: Image 2, Image 1.
The baby from Image 3 is too young to sit up or hold up their own head, so Mom cradles them in both arms, lying the way they lie in Image 3, head supported in the crook of an elbow, never sitting or standing on their own. The baby's face keeps the same side and angle toward the camera as in Image 3, with the same expression and eyes closed. Whoever holds the baby holds nothing else.
Mom and Dad each keep the head angle and expression from their own photo, leaning in toward each other, relaxed.
One camera at eye level a few steps back, framed from just above their heads to their laps, so the baby in Mom's arms is fully in the picture and the faces are large.
Light: an ordinary ceiling light and a table lamp, with the fire glowing off to one side; soft natural shadows under brows and chins, and the same light on all three.
Colour: neutral white balance, as an unedited phone records it: whites stay white and greys stay grey. Every person's skin keeps the exact tone of their own photo, with no warm, orange, red or pink cast.
Clothes: everyone has changed into their own everyday clothes for a winter evening at home, in different colours and garments, like a family that didn't plan what to wear: a knitted jumper, a cardigan or a soft flannel shirt, with jeans or casual trousers. The baby wears a plain soft sleepsuit, wrapped in a light blanket. No top, colour or print from the photos stays.

This is one real photograph taken in one moment, not a collage or composite. No text or watermark.
```

---

## Test B: two kids + a dog on the beach, standing, restyle

**Proves:** the 28 Nov "girl and dog hovering at shoulder height on a beach" failure stays fixed. It uses the Test 8 height anchors, written as general rules with no image numbers, a standing outdoor scene and phone deep focus.

**Inputs:** Image 1 Mom, Image 2 Dad, Image 3 a child of about 7, Image 4 a child of about 4, Image 5 a dog.

```
Create one new photo of this family together, on a sandy beach at sunset, with small waves behind them and footprints in the sand. It should look like an ordinary, unedited photo a relative took on a phone's main camera from a few steps back: a 26mm-equivalent wide lens with small-sensor deep focus, so the beach and the sea behind them stay mostly sharp with no blurred-background portrait effect, and the same everyday softness and detail as the family's own photos, never sharper.

Reference photos, used only to know what each person looks like:
Image 1: Mom, [hair, glasses details], [expression].
Image 2: Dad, [hair, facial hair details], [expression].
Image 3: [Daughter/Son], a child of about 7, [hair details], [expression].
Image 4: [Daughter/Son], a child of about 4, [hair details], [expression].
Image 5: the dog, [breed and colour].
Include only these four people and the dog.

Images 3 and 4 are siblings and look alike: each face belongs to its own image number, and no two faces are blended. Each person's face must match their own image exactly: the same person, never a look-alike, whatever the family calls them: face shape, eyes, nose, mouth, teeth, skin tone, age, hair, facial hair, glasses and build. Skin keeps the texture and softness of each person's own photo, with no added pores, deepened wrinkles, shine, smoothing or retouching.

The picture shows exactly 4 people and 1 dog, everyone standing on the sand at their true height.
Back, standing, left to right: Image 2, Image 1.
In front of them, standing, left to right: Image 3, Image 4.
Heights are real: the 7-year-old's head reaches about a standing adult's lower chest, and the 4-year-old's about an adult's hip. Nobody is lifted or floating; every foot is on the sand. Each child's head is smaller than an adult's, in true proportion to their age.
The dog sits on the sand at the front of the group, with a hand resting on it.
Each person keeps the head angle and expression from their own photo; poses are relaxed and close, with a hand on a child's shoulder.
One camera a few steps back at about the adults' chest height, framed from just above the adults' heads to about their knees: the children are seen from head to knee, and the dog sits on the sand inside the picture.
Light: the low sun behind them: warm light along their hair and shoulders, their faces in soft, even shade, and the bright sky a little washed out, the way a phone exposes for faces at sunset. The same light falls on the people and the dog.
Clothes: everyone has changed into light summer clothes in different colours and garments, like a family that didn't plan what to wear: linen shirts, a sundress, shorts, barefoot. No top, colour or print from the photos stays.

This is one real photograph taken in one moment, not a collage or composite. No text or watermark.
```

---

## Test C: three generations, three child ages, studio, preserve

**Proves:** Test 8's same-bench placement with more people and a toddler on a lap, under the new studio look, at a size where Test 4 showed identity can collapse.

**Inputs:** Image 1 Grandma, Image 2 Grandpa, Image 3 Mom, Image 4 a toddler of about 2, Image 5 a child of about 10, Image 6 a child of about 5.

```
Create one new photo of this family together, in front of a plain mid-grey studio paper backdrop. It should look like a plain photo from a modest local photography studio: one large soft light, true colours, matte skin with no shine or glossy highlights, and the same everyday softness and detail as the family's own photos, never sharper. No retouching or colour grading.

Reference photos, used only to know what each person looks like:
Image 1: Grandma, [hair, glasses details], [expression]; wearing [...].
Image 2: Grandpa, [hair, facial hair, glasses details], [expression]; wearing [...].
Image 3: Mom, [hair details], [expression]; wearing [...].
Image 4: Baby, a toddler of about 2, [hair details], [expression]; wearing [...].
Image 5: [Daughter/Son], a child of about 10, [hair details], [expression]; wearing [...].
Image 6: [Daughter/Son], a child of about 5, [hair details], [expression]; wearing [...].
Include only these six people.

Images 4, 5 and 6 are siblings and look alike: each face belongs to its own image number, and no two faces are blended. Each person's face must match their own image exactly: the same person, never a look-alike, whatever the family calls them: face shape, eyes, nose, mouth, teeth, skin tone, age, hair, facial hair, glasses and build. Skin keeps the texture and softness of each person's own photo, with no added pores, deepened wrinkles, shine, smoothing or retouching.

The picture shows exactly 6 people.
Sitting side by side on a low wooden bench, left to right: Image 6, Image 2, Image 5, Image 1. The toddler from Image 4 sits on Grandma's lap.
Standing behind the bench: Image 3.
The children sit on the bench itself, at the same distance from the camera as the adults, never in front of them or on a lap except the toddler. Heights are real: sitting, the 10-year-old's head reaches about a seated adult's chin and the 5-year-old's about a seated adult's shoulder. Each child's head is smaller than an adult's, in true proportion to their age.
Each person keeps the head angle and expression from their own photo. Poses are relaxed and varied: people lean in a little and hands rest on a shoulder or a lap; no two people share the same pose, and every arm only reaches the person right next to it.
One camera a few steps back at the seated adults' eye height, at a normal portrait distance, framed from just above the standing person's head to the seated people's knees.
Light: one large soft light from the front-left, like a big window, with a little fill from the right; the same light falls on everyone.
Colour: neutral white balance, as an unedited camera records it: whites stay white and greys stay grey. Every person's skin keeps the exact tone of their own photo, with no warm, orange, red or pink cast.
Clothes: everyone wears exactly the clothes from their own photo, as listed above. Printed words, logos and patterns on clothes stay as they are.

This is one real photograph taken in one moment, not a collage or composite. Add no captions, text or watermark of your own.
```

---

## Test G: standing outdoor adults, Autumn Park, restyle (wheelchair optional)

**Proves:** Test 3's stiff "military line-up" on Autumn Park goes away with the Test 5 pose block plus phone optics. If you have a photo of a relative in a wheelchair (with their OK), add the bracketed lines, because the wheelchair rule has never been tested on GPT-2.6.

**Inputs:** 5 adults; Image 2 optionally in a wheelchair.

```
Create one new photo of this family together, on a park path in autumn, with orange and yellow trees, fallen leaves on the path and a bench further back. It should look like an ordinary, unedited photo a relative took on a phone's main camera from a few steps back: a 26mm-equivalent wide lens with small-sensor deep focus, so the trees behind them stay mostly sharp with no blurred-background portrait effect, and the same everyday softness and detail as the family's own photos, never sharper.

Reference photos, used only to know what each person looks like:
Image 1: [role], [hair details], [expression].
Image 2: [role], [hair details], [expression]. [Uses a wheelchair: keep it exactly as in their photo.]
Image 3: [role], [hair details], [expression].
Image 4: [role], [hair details], [expression].
Image 5: [role], [hair details], [expression].
Include only these five people.

Each person's face must match their own image exactly: the same person, never a look-alike, whatever the family calls them: face shape, eyes, nose, mouth, teeth, skin tone, age, hair, facial hair, glasses and build. Skin keeps the texture and softness of each person's own photo, with no added pores, deepened wrinkles, shine, smoothing or retouching.

The picture shows exactly 5 people on the path, left to right: Image [a], Image [b], Image 2, Image [c], Image [d]. [Image 2 sits in their wheelchair at the front of the group; the others stand around them at their true height.]
Each person keeps the head angle and expression from their own photo; they are placed so those angles turn in toward the middle of the group. Poses are relaxed and varied, like a real family photo on a walk: some lean in, one has a hand in a coat pocket, another an arm through a neighbour's arm, and weight rests on one leg. No two people share the same pose, nobody stands to attention, and every arm only reaches the person right next to it, at its real length.
One camera a few steps back at eye level, framed from just above their heads to about mid-thigh, so the faces stay large.
Light: soft afternoon daylight through the trees, from one side, with natural shadows under brows and chins; the same light falls on everyone.
Colour: neutral white balance, as an unedited phone records it: whites stay white and greys stay grey. Every person's skin keeps the exact tone of their own photo, with no warm, orange, red or pink cast.
Clothes: everyone has changed into their own everyday autumn clothes in different colours and garments, like a family that didn't plan what to wear: a padded jacket, a wool coat, a hoodie under a denim jacket, a jumper with a scarf, jeans and boots. No top, colour or print from the photos stays.

This is one real photograph taken in one moment, not a collage or composite. No text or watermark.
```

---

## Test D: faded memorial print + modern phone photos, Christmas Holiday, restyle

**Proves:** one old, faded or black-and-white print can sit next to sharp phone photos without being over-sharpened into a stranger or left looking pasted in.

**Inputs:** Image 1 a relative from an old faded print (colour or black-and-white); Images 2-4 modern phone photos.

```
Create one new photo of this family together, in their own living room at Christmas, with a decorated tree off to one side, a few wrapped presents, a lived-in sofa and a framed landscape print on the wall. It should look like an ordinary, unedited photo a relative took on a phone's main camera from a few steps back: a 26mm-equivalent wide lens with small-sensor deep focus, so the room behind them stays mostly sharp with no blurred-background portrait effect, and the same everyday softness and detail as the family's own photos, never sharper.

Reference photos, used only to know what each person looks like:
Image 1: [role], [hair, glasses, facial hair details], [expression]. Their photo is an old, faded print.
Image 2: [role], [details], [expression].
Image 3: [role], [details], [expression].
Image 4: [role], [details], [expression].
Include only these four people.

Each person's face must match their own image exactly: the same person, never a look-alike, whatever the family calls them: face shape, eyes, nose, mouth, teeth, skin tone, age, hair, facial hair, glasses and build. Skin keeps the texture and softness of each person's own photo, with no added pores, deepened wrinkles, shine, smoothing or retouching.
Image 1 is an old print: show this person at the age they are in it, photographed today with everyone else, in the same light, in natural colour and at the same sharpness as the others. Keep their face exactly as the print shows it, and invent no detail it doesn't have.

The picture shows exactly 4 people.
Sitting on the sofa, left to right: Image [a], Image [b].
Standing behind the sofa, left to right: Image [c], Image [d].
Each person keeps the head angle and expression from their own photo; poses are relaxed and close, hands on shoulders, no two people in the same pose.
One camera at eye level a few steps back, framed from just above the standing people's heads to the seated people's laps.
Light: an ordinary ceiling light and the tree lights, with soft natural shadows under brows and chins; the same light falls on everyone.
Colour: neutral white balance, as an unedited phone records it. Every person's skin keeps the exact tone of their own photo, with no warm, orange, red or pink cast.
Clothes: everyone has changed into their own Christmas clothes in different colours and garments: a red jumper, a dark-green cardigan, a tartan shirt, a cream knit. No top, colour or print from the photos stays.

This is one real photograph taken in one moment, not a collage or composite. No text or watermark.
```

---

# Round 2 (10 Dec 2026): only the fixes round 1 called for

Same settings as round 1. Use 16:9 for R1, as in your Test C run, and 4:3 for the rest. Four renders.

## R1: Test C again, one person standing behind a seated row

**Fixes:** in Test C, Mom stood alone behind the bench and reached both grandparents' far shoulders, with arms about one and a half times their real length.

Use your Test C prompt and inputs, and replace everything from "The picture shows exactly 6 people." to the line before "One camera" with this:

```
The picture shows exactly 6 people.
Sitting side by side on a low wooden bench, left to right: Image 6, Image 2, Image 5, Image 1.
The baby from Image 4 is too young to sit up or hold up their own head, so Grandma cradles them in both arms, lying the way they lie in Image 4, head supported in the crook of an elbow, never sitting or standing on their own. The baby's face keeps the same side and angle toward the camera as in Image 4, with the same expression and eyes closed. Whoever holds the baby holds nothing else.
Standing behind the middle of the bench: Image 3. The person standing rests their hands only on the shoulders of the two people directly in front of them, arms at their natural length, never reaching around anyone else.
The children sit on the bench itself, at the same distance from the camera as the adults. Heights are real: sitting, a 7-year-old's head reaches about a seated adult's chin, and a 4-year-old's about a seated adult's shoulder. Each child's head is smaller than an adult's, in true proportion to their age.
Each person keeps the head angle and expression from their own photo. Heads are at different heights, never one level line. Poses are relaxed and varied; no two people share the same pose.
```

## R2: Beach again, sun to the side, no catalogue look

**Fixes:**
- Faces were lit from the front under a sunset, so they looked pasted onto a postcard.
- The sea came out over-sharp.
- Everyone stood in a stiff catalogue line-up in matching pastels.

Same inputs as Test B.

```
Create one new photo of this family together, on a sandy beach in the late afternoon, with small waves behind them and footprints in the sand. It should look like an ordinary, unedited photo a relative took on a phone's main camera from a few steps back: a 26mm-equivalent wide lens, everything in reasonable focus, the sea and sky softened by distance and the phone's own processing, and the same everyday softness and detail as the family's own photos, never sharper.

Reference photos, used only to know what each person looks like:
Image 1: Mom, [hair details], [expression].
Image 2: Dad, [hair details], [expression].
Image 3: [Son], a child of about 7, [hair details], [expression].
Image 4: [Daughter], a child of about 4, [hair details], [expression].
Image 5: the dog, [breed and colour].
Include only these four people and the dog.

Images 3 and 4 are siblings and look alike: each face belongs to its own image number, and no two faces are blended. Each person's face must match their own image exactly: the same person, never a look-alike, whatever the family calls them: face shape, eyes, nose, mouth, teeth, skin tone, age, hair, facial hair, glasses and build. Skin keeps the texture and softness of each person's own photo, with no added pores, deepened wrinkles, shine, smoothing or retouching.

The picture shows exactly 4 people and 1 dog, everyone on the sand at their true height.
Back, standing, left to right: Image 2, Image 1.
In front of them, standing, left to right: Image 3, Image 4.
Heights are real: the 7-year-old's head reaches about a standing adult's lower chest, and the 4-year-old's about an adult's hip. Nobody is lifted or floating; every foot is on the sand. Each child's head is smaller than an adult's, in true proportion to their age.
The dog sits on the sand at the front of the group, with a hand resting on it.
Each person keeps the head angle and expression from their own photo. It is a moment between poses, not a line-up: the children lean back against their parents, the adults turn a little toward each other, and heads are at different heights.
One camera a few steps back at about the adults' chest height, framed from just above the adults' heads to about their knees.
Light: the low sun off to the left, outside the picture: warm light on the left side of everyone's faces and hair and soft natural shadow on the right side, the same on the people and the dog. The sky is pale and a little washed out, the way a phone exposes for faces. Each person's skin keeps the tone of their own photo, warmed only by the sunlight.
Clothes: everyone has changed into ordinary summer clothes a family really owns, in everyday colours that don't match each other: a faded t-shirt, a cotton shirt, shorts, a simple sundress, barefoot. No top, colour or print from the photos stays.

This is one real photograph taken in one moment, not a collage or composite. No text or watermark.
```

## R3: Old print again, new wording

**Fixes:** in Test D:
- She looked off-camera while everyone else looked at the lens.
- She got freckles and rosy cheeks the print doesn't show, probably from its printed dots.
- Her skin came out smoother than everyone else's.

Use your Test D prompt and inputs, and make two changes.

1. Replace the paragraph that starts "Image 1 is an old print" with:

```
Image 1 is an old black-and-white print made of tiny printed dots. Show this person at the age they are in it, photographed today with everyone else, in natural colour and in the same light. Keep their face exactly as the print shows it, at the same level of detail: no sharper and no smoother than the print allows. The printed dots are not skin: give them clear, even skin, with no freckles, spots or texture the print doesn't clearly show, and no rosy or flushed cheeks.
```

2. Add this sentence after the line that starts "Each person keeps the head angle":

```
Everyone, including Image 1, looks into the camera.
```

## R4 (optional): Test F room and head heights

**Fixes:** in both Test F renders:
- Framed photos of people (and, in one, a religious painting) appeared on the mantel.
- Each row's heads sat at one ruler height, with all four people in the back row leaning on the sofa back the same way.

Use whichever Test F prompt you preferred, and make two changes.

1. Replace the room description with:

```
in their own lived-in living room: a worn sofa with a throw and mismatched cushions, a lit brick fireplace off to the right side of the picture with only a clock, two candles and a small plant on the mantel, and one framed painting of mountains on the wall
```

2. Add this after the slot list:

```
Heads are at different heights: some people lean in lower and others sit or stand straighter, and nobody in a row lines up at one level. Only some of the people behind lean on the sofa back.
```
