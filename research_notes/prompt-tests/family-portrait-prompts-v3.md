# Family portrait prompt v3 — tests (2026-11-18)

Settings to match the live site: model `openai/gpt-image-2.6/sunburst/edit`, quality `medium`, reasoning effort `high`, image size `landscape_4_3`.
**On the playground, upload the photos in the order the "Image 1, Image 2…" lines describe.** That's only for this manual test: on the site the lines are written from the customer's own upload order automatically.

The labels say only what is plainly visible (no ages), the same way the site's photo check writes them.

Then run one extra test on your best prompt, changing a single setting each time:
- quality `high` instead of `medium` (finer faces, higher cost)
- custom image size 1536 × 1152 instead of `landscape_4_3` (1024 × 768 now; bigger faces hold likeness better, higher cost)

## 1. Gentle Bokeh — set A (dog, woman, man, woman), clothes keep

The exact run that pasted the man and changed the mouths.

```text
Create one new picture of this family together, with small warm lights and dark greenery far behind them, blurred into soft round dots. It should look like a real photo from a family's session with a local photographer: simple soft light, true colours, skin left natural. No magazine retouching, glamour or dramatic colour grading.

Reference photos, used only to know what each person looks like:
Image 1: the pet, a curly apricot poodle.
Image 2: a person with short blonde hair and hoop earrings.
Image 3: a person with a greying dark beard and a black cap.
Image 4: a person with short brown hair.
Take nothing else from them: not their crop, camera angle, distance, head tilt, expression, lighting, background or pose. Many are close phone selfies; do not paste faces, heads or cut-outs from them.

The new picture shows exactly 3 people and 1 pet, each appearing once, even if they are in more than one reference photo. They stand and sit close together in a simple group, taller people behind, children and older people in front. One camera takes this picture from a few metres away at eye level, so everyone is seen from the same height and distance, sized right for their age, close together and fully in frame. Pose everyone fresh: upright and relaxed, heads straight and turned toward the camera, each with a calm, natural, friendly expression and a soft smile, whatever their face is doing in their photo. Pose them as a family, not as couples.
Light: soft studio light from the front-left, with gentle fill.
Clothes: Everyone wears the clothes from their own photo.

Keep each person's exact likeness: face shape, eyes, nose, mouth and teeth, skin tone and texture, age, hairstyle, facial hair, glasses and body shape. No beautifying, slimming, smoothing or retouching.
One single picture, not a collage. No text or watermark.
```

## 2. Christmas Morning Pajamas — set A (dog, woman, man, woman), clothes match the setting

Phone-photo look and outfit change.

```text
Create one new picture of this family together, in their living room on Christmas morning, with a lit tree, presents and torn wrapping paper on the rug. It should look like a real, unedited photo a relative took on a phone: natural light, everyday colours, a little phone-camera noise and softness, framed casually with everyone fully in the picture. Honest and unposed, with no retouching, glamour or dramatic colour grading.

Reference photos, used only to know what each person looks like:
Image 1: the pet, a curly apricot poodle.
Image 2: a person with short blonde hair and hoop earrings.
Image 3: a person with a greying dark beard and a black cap.
Image 4: a person with short brown hair.
Take nothing else from them: not their crop, camera angle, distance, head tilt, expression, lighting, background or pose. Many are close phone selfies; do not paste faces, heads or cut-outs from them.

The new picture shows exactly 3 people and 1 pet, each appearing once, even if they are in more than one reference photo. They sit close together on the rug in front of the tree, children in front. One camera takes this picture from a few metres away at eye level, so everyone is seen from the same height and distance, sized right for their age, close together and fully in frame. Pose everyone fresh: upright and relaxed, heads straight and turned toward the camera, each with a calm, natural, friendly expression and a soft smile, whatever their face is doing in their photo. Pose them as a family, not as couples.
Light: morning window light and the tree lights.
Clothes: Matching red-and-green tartan flannel pyjamas; a pet may wear a matching plaid bandana.

Keep each person's exact likeness: face shape, eyes, nose, mouth and teeth, skin tone and texture, age, hairstyle, facial hair, glasses and body shape. No beautifying, slimming, smoothing or retouching.
One single picture, not a collage. No text or watermark.
```

## 3. Matte Black — set B (3 photos, 4 people), clothes keep

Studio look, own clothes. Compare with the old results.

```text
Create one new picture of this family together, in front of a plain charcoal studio backdrop that fades to near-black at the edges. It should look like a real photo from a family's session with a local photographer: simple soft light, true colours, skin left natural. No magazine retouching, glamour or dramatic colour grading.

Reference photos, used only to know what each person looks like:
Image 1: a person with long blonde hair.
Image 2: a person with short brown hair and black glasses.
Image 3, left to right: a person with long brown hair; a person with long brown hair in a cheer uniform.
Take nothing else from them: not their crop, camera angle, distance, head tilt, expression, lighting, background or pose. Many are close phone selfies; do not paste faces, heads or cut-outs from them.

The new picture shows exactly 4 people, each appearing once, even if they are in more than one reference photo. They stand and sit close together in a simple group, taller people behind, children and older people in front. One camera takes this picture from a few metres away at eye level, so everyone is seen from the same height and distance, sized right for their age, close together and fully in frame. Pose everyone fresh: upright and relaxed, heads straight and turned toward the camera, each with a calm, natural, friendly expression and a soft smile, whatever their face is doing in their photo. Pose them as a family, not as couples.
Light: soft studio light from the front-left, with gentle fill.
Clothes: Everyone wears the clothes from their own photo.

Keep each person's exact likeness: face shape, eyes, nose, mouth and teeth, skin tone and texture, age, hairstyle, facial hair, glasses and body shape. No beautifying, slimming, smoothing or retouching.
One single picture, not a collage. No text or watermark.
```

## 4. Christmas Tree Farm — set B (3 photos, 4 people), clothes match the setting

The editorial-looking result from before.

```text
Create one new picture of this family together, at a Christmas tree farm on a cold afternoon, with rows of fir trees, frost on the ground and a freshly cut tree beside them. It should look like a real, unedited photo a relative took on a phone: natural light, everyday colours, a little phone-camera noise and softness, framed casually with everyone fully in the picture. Honest and unposed, with no retouching, glamour or dramatic colour grading.

Reference photos, used only to know what each person looks like:
Image 1: a person with long blonde hair.
Image 2: a person with short brown hair and black glasses.
Image 3, left to right: a person with long brown hair; a person with long brown hair in a cheer uniform.
Take nothing else from them: not their crop, camera angle, distance, head tilt, expression, lighting, background or pose. Many are close phone selfies; do not paste faces, heads or cut-outs from them.

The new picture shows exactly 4 people, each appearing once, even if they are in more than one reference photo. They stand close together between the rows of trees. One camera takes this picture from a few metres away at eye level, so everyone is seen from the same height and distance, sized right for their age, close together and fully in frame. Pose everyone fresh: upright and relaxed, heads straight and turned toward the camera, each with a calm, natural, friendly expression and a soft smile, whatever their face is doing in their photo. Pose them as a family, not as couples.
Light: low winter sun behind the trees.
Clothes: Flannel shirts, quilted vests, wool coats, jeans and boots.

Keep each person's exact likeness: face shape, eyes, nose, mouth and teeth, skin tone and texture, age, hairstyle, facial hair, glasses and body shape. No beautifying, slimming, smoothing or retouching.
One single picture, not a collage. No text or watermark.
```

## 5. Neutral Gray — set B (3 photos, 4 people), clothes match the setting

The clothing bug: Match the setting on a Studio preset now changes clothes.

```text
Create one new picture of this family together, in front of a plain mid-grey studio paper backdrop, slightly darker at the corners. It should look like a real photo from a family's session with a local photographer: simple soft light, true colours, skin left natural. No magazine retouching, glamour or dramatic colour grading.

Reference photos, used only to know what each person looks like:
Image 1: a person with long blonde hair.
Image 2: a person with short brown hair and black glasses.
Image 3, left to right: a person with long brown hair; a person with long brown hair in a cheer uniform.
Take nothing else from them: not their crop, camera angle, distance, head tilt, expression, lighting, background or pose. Many are close phone selfies; do not paste faces, heads or cut-outs from them.

The new picture shows exactly 4 people, each appearing once, even if they are in more than one reference photo. They stand and sit close together in a simple group, taller people behind, children and older people in front. One camera takes this picture from a few metres away at eye level, so everyone is seen from the same height and distance, sized right for their age, close together and fully in frame. Pose everyone fresh: upright and relaxed, heads straight and turned toward the camera, each with a calm, natural, friendly expression and a soft smile, whatever their face is doing in their photo. Pose them as a family, not as couples.
Light: soft studio light from the front-left, with gentle fill.
Clothes: Coordinated clothes in solid navy, white, grey and denim, with no logos.

Keep each person's exact likeness: face shape, eyes, nose, mouth and teeth, skin tone and texture, age, hairstyle, facial hair, glasses and body shape. No beautifying, slimming, smoothing or retouching.
One single picture, not a collage. No text or watermark.
```

