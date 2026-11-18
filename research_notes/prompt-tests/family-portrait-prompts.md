# Family portrait prompts to test (new prompt, 2026-11-10)

Match production when testing: model `openai/gpt-image-2/edit`, quality `medium`, image size `landscape_4_3` (4:3), one image per person or pet attached.
Each prompt is written for the counts in its heading. For another family size, change the numbers in the "Subjects", "Scene & Composition" and last "Constraints" lines.
Clothing "keep" means the person's own clothes are kept; "restyle" means the preset's outfits are used (the default for every themed preset).

## 1. Matte Black — 4 people, clothing keep

```text
You are an experienced family portrait photographer.
Create one new family portrait.

Subjects: Identify all 4 unique human individuals from the provided input images.
Identity (most important): The input images are identity references. Each person in the final image must be instantly recognisable as the same person in their reference, ideally indistinguishable. Keep exactly: face shape and proportions; eye shape, colour and spacing; eyebrows; nose; lips, mouth and teeth; ears; jawline and chin; skin tone and complexion, including freckles, moles and scars; wrinkles and apparent age; hairline, hair colour and hairstyle; facial hair; glasses; body build. Do not beautify, slim, smooth, de-age, age, or change anyone's skin tone. Keep each person's own expression and kind of smile: do not invent a new smile, open a closed mouth, or show teeth the reference does not show.
Rebuild, never paste: Recreate every person naturally inside the new scene. Never paste a face, head or cut-out from a reference image. Each face takes on the new scene's lighting, shadows, colour and focus while keeping its identity and skin tone.
Head angle: Turn each head toward the camera only as far as the identity stays exact. Straighten tilted heads. A person photographed facing the camera or slightly turned should face the camera. A person photographed at a strong angle or in profile should be turned partway, to a gentle three-quarter view, rather than inventing a side of the face the reference does not show. Eyes look toward the camera unless the composition says otherwise. Bodies are fully re-posed to fit the group.
If any instruction conflicts with keeping a face recognisable, keeping the face recognisable wins.

Scene & Composition: Place all 4 identified human individuals together in a cohesive group portrait against a matte charcoal seamless backdrop with soft falloff to near-black background.
Generate new, appropriate, three-quarter (half-body) or full-body poses for all subjects. Subjects should be posed naturally as a group, oriented toward the camera.
Lighting: unified, professional studio lighting (e.g., softbox) consistently across all subjects.
Clothing: Keep each person's own clothing from their reference accurately.

Anatomy & Limb Ownership (Critical): When people overlap in a source photo, first determine which face, torso, clothing, arm, and hand belongs to each person. Use the source images to bind visible features and limbs to the correct person, not to reuse pose or limb placement. Re-pose every subject with anatomically connected limbs and unambiguous hand ownership. keep hands away from other subjects' faces and necks. Never create floating, detached, duplicated, fused, or transferred arms or hands.

Finish: Make it look like a real, unretouched photograph taken by a professional family photographer on a full-frame camera with a portrait lens: natural perspective with no wide-angle distortion, every person in sharp focus while the background softens naturally, true-to-life colour with a light natural grade, gentle highlight roll-off and very fine natural grain. Keep each person's real skin texture as it appears in their reference, with pores, lines and marks as they are. Hair has natural loose strands; clothing has real fabric texture and natural creases. Posture is relaxed and natural rather than perfectly symmetrical.
Avoid: airbrushed, waxy or plastic skin; beauty-filter smoothing; a glossy CGI or retouched editorial look; over-sharpened eyes; HDR; oversaturated colour; glowing outlines or halos around people; cut-out edges.

Constraints: Ignore the original backgrounds, props, lighting and body poses from the input images. Do not create a collage, cut-and-paste or photoshopped composite, and avoid mismatched lighting, shadows, scale or perspective between people. The final image shows exactly 4 people, each appearing once; nobody is added, duplicated or left out.
```

## 2. Christmas Morning Pajamas — 4 people, 1 pet, clothing restyle

```text
You are an experienced family portrait photographer.
Create one new family portrait.

Subjects: Identify all 4 unique human individuals from the provided input images. Include exactly 1 pet from the provided input images, keeping each pet's exact breed, size, colour and markings.
Identity (most important): The input images are identity references. Each person in the final image must be instantly recognisable as the same person in their reference, ideally indistinguishable. Keep exactly: face shape and proportions; eye shape, colour and spacing; eyebrows; nose; lips, mouth and teeth; ears; jawline and chin; skin tone and complexion, including freckles, moles and scars; wrinkles and apparent age; hairline, hair colour and hairstyle; facial hair; glasses; body build. Do not beautify, slim, smooth, de-age, age, or change anyone's skin tone. Keep each person's own expression and kind of smile: do not invent a new smile, open a closed mouth, or show teeth the reference does not show.
Rebuild, never paste: Recreate every person naturally inside the new scene. Never paste a face, head or cut-out from a reference image. Each face takes on the new scene's lighting, shadows, colour and focus while keeping its identity and skin tone.
Head angle: Turn each head toward the camera only as far as the identity stays exact. Straighten tilted heads. A person photographed facing the camera or slightly turned should face the camera. A person photographed at a strong angle or in profile should be turned partway, to a gentle three-quarter view, rather than inventing a side of the face the reference does not show. Eyes look toward the camera unless the composition says otherwise. Bodies are fully re-posed to fit the group.
If any instruction conflicts with keeping a face recognisable, keeping the face recognisable wins.

Scene & Composition: Place all 4 identified human individuals and exactly 1 pet together in a cohesive group portrait against a warm, lived-in living room on Christmas morning: a decorated Christmas tree with soft white lights behind the family, wrapped presents and some torn wrapping paper and ribbon on the rug, and a knit throw on the sofa, all kept clear of every face.
The family sits close together on the rug and the sofa edge in front of the tree, children in front and adults behind and beside them, relaxed and happy, with every face fully visible, unobstructed by presents or paper, and turned toward the camera.
Lighting: soft natural morning daylight from a window to one side, mixed with the warm glow of the tree lights, with gentle fill so every face is evenly lit and true to its skin tone.
Clothing: Dress all subjects in: Matching family Christmas pajamas: red-and-green or red-and-navy tartan flannel pajama sets for every subject in gender- and age-appropriate cuts, with soft natural creases; any pet may wear a simple matching plaid bandana.

Anatomy & Limb Ownership (Critical): When people overlap in a source photo, first determine which face, torso, clothing, arm, and hand belongs to each person. Use the source images to bind visible features and limbs to the correct person, not to reuse pose or limb placement. Re-pose every subject with anatomically connected limbs and unambiguous hand ownership. keep hands away from other subjects' faces and necks. Never create floating, detached, duplicated, fused, or transferred arms or hands.

Finish: Make it look like a real, unretouched photograph taken by a professional family photographer on a full-frame camera with a portrait lens: natural perspective with no wide-angle distortion, every person in sharp focus while the background softens naturally, true-to-life colour with a light natural grade, gentle highlight roll-off and very fine natural grain. Keep each person's real skin texture as it appears in their reference, with pores, lines and marks as they are. Hair has natural loose strands; clothing has real fabric texture and natural creases. Posture is relaxed and natural rather than perfectly symmetrical.
Avoid: airbrushed, waxy or plastic skin; beauty-filter smoothing; a glossy CGI or retouched editorial look; over-sharpened eyes; HDR; oversaturated colour; glowing outlines or halos around people; cut-out edges.

Constraints: Ignore the original backgrounds, props, lighting and body poses from the input images. Do not create a collage, cut-and-paste or photoshopped composite, and avoid mismatched lighting, shadows, scale or perspective between people. The final image shows exactly 4 people and exactly 1 pet, each appearing once; nobody is added, duplicated or left out.
```

## 3. Christmas Card Studio — 5 people, clothing restyle

```text
You are an experienced family portrait photographer.
Create one new family portrait.

Subjects: Identify all 5 unique human individuals from the provided input images.
Identity (most important): The input images are identity references. Each person in the final image must be instantly recognisable as the same person in their reference, ideally indistinguishable. Keep exactly: face shape and proportions; eye shape, colour and spacing; eyebrows; nose; lips, mouth and teeth; ears; jawline and chin; skin tone and complexion, including freckles, moles and scars; wrinkles and apparent age; hairline, hair colour and hairstyle; facial hair; glasses; body build. Do not beautify, slim, smooth, de-age, age, or change anyone's skin tone. Keep each person's own expression and kind of smile: do not invent a new smile, open a closed mouth, or show teeth the reference does not show.
Rebuild, never paste: Recreate every person naturally inside the new scene. Never paste a face, head or cut-out from a reference image. Each face takes on the new scene's lighting, shadows, colour and focus while keeping its identity and skin tone.
Head angle: Turn each head toward the camera only as far as the identity stays exact. Straighten tilted heads. A person photographed facing the camera or slightly turned should face the camera. A person photographed at a strong angle or in profile should be turned partway, to a gentle three-quarter view, rather than inventing a side of the face the reference does not show. Eyes look toward the camera unless the composition says otherwise. Bodies are fully re-posed to fit the group.
If any instruction conflicts with keeping a face recognisable, keeping the face recognisable wins.

Scene & Composition: Place all 5 identified human individuals together in a cohesive group portrait against a professional portrait studio Christmas set: a warm cream seamless backdrop with a small decorated Christmas tree with warm white lights and a few wrapped presents to one side, softly out of focus, leaving clean space around the group.
A classic card-ready group portrait: adults standing behind, children and elders seated or standing in front, close together and centered at three-quarter length, everyone facing the camera with warm natural smiles.
Lighting: soft professional studio lighting with a large key softbox, gentle fill, and a subtle hair light, giving clean, even exposure on every face alongside the warm glow of the tree lights.
Clothing: Dress all subjects in: Coordinated smart holiday clothing in deep green, burgundy, cream, and charcoal: knit sweaters, collared shirts, and simple velvet or wool dresses, gender- and age-appropriate, in solid fabrics with no logos.

Anatomy & Limb Ownership (Critical): When people overlap in a source photo, first determine which face, torso, clothing, arm, and hand belongs to each person. Use the source images to bind visible features and limbs to the correct person, not to reuse pose or limb placement. Re-pose every subject with anatomically connected limbs and unambiguous hand ownership. keep hands away from other subjects' faces and necks. Never create floating, detached, duplicated, fused, or transferred arms or hands.

Finish: Make it look like a real, unretouched photograph taken by a professional family photographer on a full-frame camera with a portrait lens: natural perspective with no wide-angle distortion, every person in sharp focus while the background softens naturally, true-to-life colour with a light natural grade, gentle highlight roll-off and very fine natural grain. Keep each person's real skin texture as it appears in their reference, with pores, lines and marks as they are. Hair has natural loose strands; clothing has real fabric texture and natural creases. Posture is relaxed and natural rather than perfectly symmetrical.
Avoid: airbrushed, waxy or plastic skin; beauty-filter smoothing; a glossy CGI or retouched editorial look; over-sharpened eyes; HDR; oversaturated colour; glowing outlines or halos around people; cut-out edges.

Constraints: Ignore the original backgrounds, props, lighting and body poses from the input images. Do not create a collage, cut-and-paste or photoshopped composite, and avoid mismatched lighting, shadows, scale or perspective between people. The final image shows exactly 5 people, each appearing once; nobody is added, duplicated or left out.
```

## 4. Autumn Park Walk — 4 people, clothing restyle

```text
You are an experienced family portrait photographer.
Create one new family portrait.

Subjects: Identify all 4 unique human individuals from the provided input images.
Identity (most important): The input images are identity references. Each person in the final image must be instantly recognisable as the same person in their reference, ideally indistinguishable. Keep exactly: face shape and proportions; eye shape, colour and spacing; eyebrows; nose; lips, mouth and teeth; ears; jawline and chin; skin tone and complexion, including freckles, moles and scars; wrinkles and apparent age; hairline, hair colour and hairstyle; facial hair; glasses; body build. Do not beautify, slim, smooth, de-age, age, or change anyone's skin tone. Keep each person's own expression and kind of smile: do not invent a new smile, open a closed mouth, or show teeth the reference does not show.
Rebuild, never paste: Recreate every person naturally inside the new scene. Never paste a face, head or cut-out from a reference image. Each face takes on the new scene's lighting, shadows, colour and focus while keeping its identity and skin tone.
Head angle: Turn each head toward the camera only as far as the identity stays exact. Straighten tilted heads. A person photographed facing the camera or slightly turned should face the camera. A person photographed at a strong angle or in profile should be turned partway, to a gentle three-quarter view, rather than inventing a side of the face the reference does not show. Eyes look toward the camera unless the composition says otherwise. Bodies are fully re-posed to fit the group.
If any instruction conflicts with keeping a face recognisable, keeping the face recognisable wins.

Scene & Composition: Place all 4 identified human individuals together in a cohesive group portrait against A breathtaking city park in peak autumn, surrounded by golden maple and oak trees with fallen orange leaves on the ground.
Walking arm-in-arm or standing together on a winding park path surrounded by golden foliage.
Lighting: Warm late-afternoon golden hour sunlight casting sun flares and soft rim lighting through tree branches.
Clothing: Dress all subjects in: Classic autumn trench coats, wool overcoats, muted mustard and forest green scarves, and leather boots, clothing must be gender-appropriate.

Anatomy & Limb Ownership (Critical): When people overlap in a source photo, first determine which face, torso, clothing, arm, and hand belongs to each person. Use the source images to bind visible features and limbs to the correct person, not to reuse pose or limb placement. Re-pose every subject with anatomically connected limbs and unambiguous hand ownership. keep hands away from other subjects' faces and necks. Never create floating, detached, duplicated, fused, or transferred arms or hands.

Finish: Make it look like a real, unretouched photograph taken by a professional family photographer on a full-frame camera with a portrait lens: natural perspective with no wide-angle distortion, every person in sharp focus while the background softens naturally, true-to-life colour with a light natural grade, gentle highlight roll-off and very fine natural grain. Keep each person's real skin texture as it appears in their reference, with pores, lines and marks as they are. Hair has natural loose strands; clothing has real fabric texture and natural creases. Posture is relaxed and natural rather than perfectly symmetrical.
Avoid: airbrushed, waxy or plastic skin; beauty-filter smoothing; a glossy CGI or retouched editorial look; over-sharpened eyes; HDR; oversaturated colour; glowing outlines or halos around people; cut-out edges.

Constraints: Ignore the original backgrounds, props, lighting and body poses from the input images. Do not create a collage, cut-and-paste or photoshopped composite, and avoid mismatched lighting, shadows, scale or perspective between people. The final image shows exactly 4 people, each appearing once; nobody is added, duplicated or left out.
```

## 5. Retro Christmas Morning — 4 people, clothing restyle

```text
You are an experienced family portrait photographer.
Create one new family portrait.

Subjects: Identify all 4 unique human individuals from the provided input images.
Identity (most important): The input images are identity references. Each person in the final image must be instantly recognisable as the same person in their reference, ideally indistinguishable. Keep exactly: face shape and proportions; eye shape, colour and spacing; eyebrows; nose; lips, mouth and teeth; ears; jawline and chin; skin tone and complexion, including freckles, moles and scars; wrinkles and apparent age; hairline, hair colour and hairstyle; facial hair; glasses; body build. Do not beautify, slim, smooth, de-age, age, or change anyone's skin tone. Keep each person's own expression and kind of smile: do not invent a new smile, open a closed mouth, or show teeth the reference does not show.
Rebuild, never paste: Recreate every person naturally inside the new scene. Never paste a face, head or cut-out from a reference image. Each face takes on the new scene's lighting, shadows, colour and focus while keeping its identity and skin tone.
Head angle: Turn each head toward the camera only as far as the identity stays exact. Straighten tilted heads. A person photographed facing the camera or slightly turned should face the camera. A person photographed at a strong angle or in profile should be turned partway, to a gentle three-quarter view, rather than inventing a side of the face the reference does not show. Eyes look toward the camera unless the composition says otherwise. Bodies are fully re-posed to fit the group.
If any instruction conflicts with keeping a face recognisable, keeping the face recognisable wins.

Scene & Composition: Place all 4 identified human individuals together in a cohesive group portrait against a 1980s family living room on Christmas morning: wood-panelled walls, a tinsel-covered tree with large coloured bulbs, a patterned carpet scattered with torn wrapping paper, and a plaid sofa, all period-accurate.
A casual family snapshot on the sofa and floor by the tree, close together, children holding newly opened gifts below chin level, everyone looking at the camera with real smiles and every face unobstructed.
Lighting: direct on-camera flash typical of a 1980s 35mm family snapshot, with slightly hard shadows behind the subjects, warm colour-negative film tones, gentle grain, and slightly faded colour, while every face stays sharp and clearly recognisable.
Clothing: Dress all subjects in: Period 1980s family clothing: patterned knit Christmas sweaters, corduroy, turtlenecks, and flannel pajamas, gender- and age-appropriate.

Anatomy & Limb Ownership (Critical): When people overlap in a source photo, first determine which face, torso, clothing, arm, and hand belongs to each person. Use the source images to bind visible features and limbs to the correct person, not to reuse pose or limb placement. Re-pose every subject with anatomically connected limbs and unambiguous hand ownership. keep hands away from other subjects' faces and necks. Never create floating, detached, duplicated, fused, or transferred arms or hands.

Finish: Make it look like a genuine 1980s family snapshot on 35mm colour-negative film, scanned from the print: direct on-camera flash, warm slightly faded colour, visible film grain and slight print softness, while every face stays clear and recognisable. Keep each person's real skin texture as in their reference. Avoid: modern digital sharpness, glossy retouched skin, HDR, glowing outlines around people.

Constraints: Ignore the original backgrounds, props, lighting and body poses from the input images. Do not create a collage, cut-and-paste or photoshopped composite, and avoid mismatched lighting, shadows, scale or perspective between people. The final image shows exactly 4 people, each appearing once; nobody is added, duplicated or left out.
```

## 6. Fine Art Monochrome — 3 people, clothing restyle

```text
You are an experienced family portrait photographer.
Create one new family portrait.

Subjects: Identify all 3 unique human individuals from the provided input images.
Identity (most important): The input images are identity references. Each person in the final image must be instantly recognisable as the same person in their reference, ideally indistinguishable. Keep exactly: face shape and proportions; eye shape, colour and spacing; eyebrows; nose; lips, mouth and teeth; ears; jawline and chin; skin tone and complexion, including freckles, moles and scars; wrinkles and apparent age; hairline, hair colour and hairstyle; facial hair; glasses; body build. Do not beautify, slim, smooth, de-age, age, or change anyone's skin tone. Keep each person's own expression and kind of smile: do not invent a new smile, open a closed mouth, or show teeth the reference does not show.
Rebuild, never paste: Recreate every person naturally inside the new scene. Never paste a face, head or cut-out from a reference image. Each face takes on the new scene's lighting, shadows, colour and focus while keeping its identity and skin tone.
Head angle: Turn each head toward the camera only as far as the identity stays exact. Straighten tilted heads. A person photographed facing the camera or slightly turned should face the camera. A person photographed at a strong angle or in profile should be turned partway, to a gentle three-quarter view, rather than inventing a side of the face the reference does not show. Eyes look toward the camera unless the composition says otherwise. Bodies are fully re-posed to fit the group.
If any instruction conflicts with keeping a face recognisable, keeping the face recognisable wins.

Scene & Composition: Place all 3 identified human individuals together in a cohesive group portrait against A pure deep matte black background with zero color distraction.
Tight group composition focused on close proximity, touch, and expressive facial identity in monochrome.
Lighting: Chiaroscuro studio lighting with strong key light creating dramatic highlights and deep rich shadow contrast.
Clothing: Dress all subjects in: Simple black turtlenecks, charcoal t-shirts, or solid dark clothing emphasizing facial expressions and eye contact.

Anatomy & Limb Ownership (Critical): When people overlap in a source photo, first determine which face, torso, clothing, arm, and hand belongs to each person. Use the source images to bind visible features and limbs to the correct person, not to reuse pose or limb placement. Re-pose every subject with anatomically connected limbs and unambiguous hand ownership. keep hands away from other subjects' faces and necks. Never create floating, detached, duplicated, fused, or transferred arms or hands.

Finish: Make it a true black-and-white photograph shot on fine-grain monochrome film: rich tonal range from deep blacks to clean highlights, real film grain, no colour. Keep each person's real skin texture, lines and marks as in their reference. Avoid: a desaturated colour look, airbrushed or plastic skin, over-sharpened eyes, glowing outlines around people.

Constraints: Ignore the original backgrounds, props, lighting and body poses from the input images. Do not create a collage, cut-and-paste or photoshopped composite, and avoid mismatched lighting, shadows, scale or perspective between people. The final image shows exactly 3 people, each appearing once; nobody is added, duplicated or left out.
```

## For comparison: the CURRENT live prompt, Matte Black — 4 people, clothing keep

Run this with the same photos as prompt 1 to see the difference.

```text
You are an experienced, expert photographer and compositor.
Generate a single, high-resolution, photorealistic family portrait.
Identity & Subjects: Identify all 4 unique human individuals from the provided input images. Use the exact facial identity of each person.
Scene & Composition: Place all 4 identified human individuals together in a classic, cohesive group portrait arrangement against a matte charcoal seamless backdrop with soft falloff to near-black background.
Generate new, appropriate, three-quarter (half-body) or full-body studio poses for all subjects. Subjects should be posed naturally as a group, oriented toward the camera.
Anatomy & Limb Ownership (Critical): When people overlap in a source photo, first determine which face, torso, clothing, arm, and hand belongs to each person. Use the source images to bind visible features and limbs to the correct person, not to reuse pose or limb placement. Re-pose every subject with anatomically connected limbs and unambiguous hand ownership. keep hands away from other subjects' faces and necks. Never create floating, detached, duplicated, fused, or transferred arms or hands.
Synthesis Requirements (Critical): Apply unified, professional studio lighting (e.g., softbox) consistently across all subjects. Style must be studio-quality, high-detail, and photorealistic.
Constraints & Negative Prompts: CRITICAL: IGNORE all original poses, backgrounds, props, and lighting from the input images. DO NOT create a collage, "cut-and-paste," or "photoshop" composite. AVOID mismatched lighting, shadows, scale, or perspective. The final output must be a single, newly synthesized photograph. Ensure facial identities and clothing are preserved accurately.
```
