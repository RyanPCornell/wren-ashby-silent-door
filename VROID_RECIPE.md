# Making the kids in VRoid Studio

VRoid Studio is free (pixiv), runs on Mac, and exports `.vrm` files that the game loads directly.
Get it at vroid.com/en/studio (Mac App Store or direct download).

## Workflow (about 15–30 minutes per character)

1. **New model**, then pick the **feminine** or **masculine** base.
2. Work through the tabs: **Face → Hair → Body → Outfit**, using the settings below.
3. **Camera/Exporter** tab → **Export** → **VRM 1.0**.
   - Set polygon reduction to about 30,000 polygons and the texture atlas to 2048.
   - Turn on **"Delete transparent meshes"** and **"Reduce materials"** (best for iPad).
4. Save the file into `Wren Ashby and the Silent Door/assets/vrm/` as `wren.vrm`, `theo.vrm`, and so on.
5. Tell Claude. It wires the model into the game and checks it on `vrmtest.html`, which shows the model walking, sitting, talking and casting.

## Making them read as 8-year-olds (Body tab)

- **Height:** the lowest it goes (about 0.8 on the slider).
- **Head size:** about 1.15–1.25.
- **Neck:** thinner and shorter.
- **Shoulders:** narrow.
- **Bust:** 0. **Waist and hips:** straight.
- **Legs:** a bit shorter. **Hands:** a bit smaller.
- **Face tab:**
  - Make the eyes bigger and set slightly lower on the face.
  - Make the chin short and round, with a small nose and a small mouth.
  - Shorten the face height and widen the cheeks.

## The cast

| Character | Hair | Eyes | Skin | Outfit |
|---|---|---|---|---|
| **Wren Ashby** (Starlight) | auburn (#8a3418), two buns + side fringe | green | light, a few freckles (face paint) | black robe with violet lining, mustard cardigan, maroon shoes; she'll get her pencil, star clip and quill-wand in code |
| **Ada Finch** (Starlight) | dark brown, neat chin-length bob | brown, round glasses | light-medium | black robe, gray cardigan, violet tie |
| **Theo Okoro-Pemberton** (Starlight) | black, short curls | dark brown | deep brown | black robe, sweater vest |
| **Mabel "Mibs" Castillo** (Starlight) | black, a messy high ponytail | hazel | tan | robe with sleeves rolled, sneakers |
| **Cordelia Thorne** (Ember) | platinum, a long sleek braid | ice blue | fair | crisp robe with crimson lining |

Add the house scarf in code, not in VRoid: it's striped in each Ink's colors and the same for everyone.

## Licensing note

Characters you make yourself in VRoid Studio are yours to use. Avoid VRoid Hub downloads of other people's models: their licenses vary.

## Dec 10 outfit rule (Ryan): skirts at or below the knee, nothing remotely sexy
- All girls: Outfit > Bottoms > the long belted plaid pleated skirt (about 34 scroll ticks down the Bottoms list, left column). It lands just below the knee on the kid body, and covers the knees when seated.
- Gray knee socks (Socks, first preset), navy blazer.
- Ties: Wren violet stripe, Cordelia red stripe; Ada and Mibs blue bow.
- Theo: Masc base, Masc Height -1, Head 0.485, same neck/hand/leg/foot shrink as the girls, skin #9A6A4A / #6E4430, short black crop #1A1614, beige blazer + tie + gray trousers whole set.
- Cordelia: long straight hair #E6DCC0, eyes #6FA8D8, skin #FBEEE4 / #EDB8A8.
- Wren's skin is #FAEBDE / #EFBAA3 and reads quite pale in the engine; warm it if Ryan wants.

## After every VRoid export: shrink for iPad
Keep the full export in models/vrm-full/ (gitignored), then:
    python3 tools/shrink_vrm.py models/vrm-full/NAME.vrm assets/vrm/NAME.vrm
Caps textures at 1024 px, thumbnail at 128 px, and drops all-zero morph data (about 16 MB -> 8 MB per kid; expressions and blink still work). Bump the ?v= on the .vrm URLs in js/main.js.

## Dec 11 grown-ups (Prologue): default adult heights, whole-set outfits
- Mom (June Ashby): Fem base, face set row 3 left, hairstyle row 2 right (shoulder bob) #7A3A22, eyes #4E8A52, height 161 cm; whole set green hoodie + long plaid skirt.
- Dad (Ollie Ashby): Masc base, face set row 2 right, short hair (top right) #8A4A22, Head Size about -0.42 (reads adult, not teen), 175 cm; whole set dark shirt + khaki trousers.
- Mr. Delgado: copy of Dad's project, hair #1E1A18, skin #B07A55 / #8A5A3E / #C89470; whole set tan double-breasted coat + olive trousers. No glasses (VRoid has none built in).
- Ms. Pruitt: Fem base, face set row 2 right, tied-back low ponytail (no bun preset) #A8A6A2; whole set long black dress with white collar.
- prologue.js: ADULT entries are .vrm URLs; person() loads a string with makeVRMPerson. Seated grown-ups still use SIT_ADULT 0.185.

## Full Book 1 cast (Dec 11 2026)
Built by copying a starter project and changing hair, skin and outfit set: boys from theo-project, girls from ada-project, men from dad-project, women from mom-project. All export as VRM 1.0, Creators "Wren Ashby and the Silent Door", then `tools/shrink_vrm.py` (1024 px).
- Maple Street: gus (red messy #B8502A, floral shirt, jeans), kid-a (long black, dark skin, green hoodie + long skirt), kid-b (blond short, dark shirt, khakis), kid-c (blonde bob, denim jacket + long cream dress), kid-d (dark skin, messy black, patterned shirt, denim shorts).
- Quillmoor students stu-a..d: school uniforms; js/cast.js recolors blazers to their Ink (ember, tide, starlight, moss) with `meet('stu-b', { ink: 'moss' })`.
- Staff: vale (silver long, black long dress, tinted violet in code), quibble (sandy gray tousled, cream sweater), brack (braided chestnut, scaled 1.3 in code), nightingale (long black, tan coat, tinted charcoal), ashgrove (blazer + tie), thimble (white hair, ghost material in code), fernhollow (wavy, green hoodie + long skirt), wexley (black bob, navy tracksuit).
- Others: grandma (white bob, cream sweater + long plaid skirt), bellweather (gray, navy tracksuit tinted conductor navy), librarian (Mrs. Okafor-Lind), towns-m, towns-f.
- Rejected: any shorts or short-skirt set for kids or staff; the red tracksuit-with-shorts for Wexley.
