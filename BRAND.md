# Cloth & Claw: Brand Facts

The single source of truth about the brand. Read it before writing any script, label or caption. If something isn't written here, **don't invent it**. Ask the user, then add the answer here.

---

## Product

- **Current focus: dog toys.** Cloth & Claw makes heavy-duty, double-stitched dog toys for power chewers.
- Construction details the user has confirmed (safe to show and say):
  - **ripstop cloth** outer, in multiple reinforced layers
  - **double stitching** (vs. the single-stitch polyester seams on cheap pet-store plush)
  - built to survive aggressive tugging and chewing
- The enemy in our stories: fluffy pet-store plush that dies in under a minute and leaves stuffing all over the rug.

### History: earlier clothing videos
The first three videos (`cloth-and-claw-claymation`, `taco-run-mission`, `penguins-built-different`) pitched Cloth & Claw as a **heavyweight clothing brand**: oversized 500 GSM cotton hoodies, wide-leg denim, the tag `EST. HEAVYWEIGHT`. Since the Barnaby video, the user has called it a **dog toy brand**.
- **Open question for the user:** does the clothing line still exist, or is it dog toys only? Until answered, **every new video is about dog toys**. Never mix hoodies or "500 GSM cotton" into a toy video.

## Recurring character

- **Barnaby**: a 45 lb (20 kg) golden retriever, the brand's power chewer. Use him in toy videos unless the script says otherwise.

## Name and lockup

- Written **Cloth & Claw** (spoken "Cloth and Claw"). On screen as **`CLOTH & CLAW`** in caps, usually with the `&` in amber `#F4A261`.
- Typical end card: a black pill with white `CLOTH & CLAW` text and an amber `&`.
- No logo file has been supplied yet. Don't fake one. If the user sends one, save it to `public/brand/` and note it here.

## Look

- Palette: asphalt `#14171C`, amber `#F4A261`, teal `#2A9D8F`, off-white `#E9E3D6`, charcoal `#2A2C31`.
- Toy look in code overlays: charcoal body, amber ripstop grid and double-stitch dashes, and an amber `C&C` tag.
- Fonts (local, in `public/fonts/`): Inter (default), Bowlby One (stamped display), Space Mono (tags and specs).
- Dog-toy videos use **user-supplied 3D, Pixar or blocky images**. See `VIRAL_FORMULA.md`. No hand-drawn characters.

## Voice and tone

- Deadpan, sarcastic, never a commercial. Bait-and-switch: an absurd or serious hook first, with the brand as the twist at ~20 to 24 s, and the last line looping back to the first. See `VIRAL_FORMULA.md`.
- Narrator: edge-tts `en-US-AndrewNeural` (alternate `en-US-ChristopherNeural`).
  - Image-pipeline videos run at `+20%` (`IMAGE_PIPELINE.md`, `VIRAL_FORMULA.md`).
  - Code-drawn style videos run at `+22%` (`STYLE_GUIDE.md` pacing rules).

## Claims and legal guardrails

- **No made-up specs.** Don't invent prices, materials, weights, warranties, "indestructible" or lifetime guarantees, chew-test numbers or certifications. Use only what is listed above or what the user provides.
- **Obvious jokes only.** Exaggerated numbers must read as comedy, like Barnaby's "14,000 PSI" with glowing red eyes. A real golden retriever bites at a few hundred PSI. Flag any exaggeration that could pass as a real product claim.
- **Other brands:** real names (Taco Bell, Chipotle, Honda and so on) appear as plain text only. Never use their logos, fonts or trade dress.
- Dog safety: don't depict or suggest unsafe use, such as swallowing toy parts or leaving a power chewer unsupervised with shredded toys, as a good thing.

## Videos made so far

| File | Format | Product |
|---|---|---|
| `out/cloth-and-claw-claymation.mp4` | code-drawn claymation | hoodie (clothing era) |
| `out/taco-run-mission.mp4` | Style 4 + 2 (3D map + HUD) | hoodie (clothing era) |
| `out/penguins-built-different.mp4` | Style 3 stick figures | hoodie (clothing era) |
| `out/cloth-and-claw-barnaby.mp4` | Style 3 cartoon, 6 cuts | **dog toy** |

## Still unknown (ask before using)

- Clothing line status (see above).
- Toy product names, sizes, prices and the toy lineup.
- Website, shop link, social handles and the call-to-action wording.
- Logo file and any official brand colours beyond the palette above.
