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
