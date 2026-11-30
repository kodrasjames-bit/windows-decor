# Podklady domů

- `vista-open-glazing.png`: atrium bez předních závěsů a subtilnější levý profil navazujícího portálu. Vytvořeno vestavěným imagegen, vloženo pouze do masky atria a čelního prosklení. Původní denní podklad, opravené dveře i neutrální strukturální spoj zůstávají samostatně zachované. [Přesné zadání](vista-open-glazing-prompt.md).

- `vista-entrance-closed.png`: oprava perspektivy zavřeného dveřního křídla a polohy madla. Vestavěný imagegen, 18. 10. 2026. Do scény vstupuje pouze oblast dveří a jejich stínování; sklo nadále zachovává vlastní původní vložku. [Přesné zadání](vista-entrance-closed-prompt.md).

- `vista-entrance-glass.png`: úprava vstupu Vily Vista vestavěným nástrojem imagegen. Do scény se vkládá pouze pevné prosklení napravo od plného dveřního křídla. Původní podklad zůstává zachovaný; okolní rám se přebarvuje, sklo nikoli. [Přesné zadání](vista-entrance-prompt.md).

- `lina-photo.png`: původní podklad dodaný uživatelem, beze změny.
- `aria-bungalow.png`: nově vygenerovaný fotorealistický architektonický podklad, 1448 × 1086 px. Vytvořeno 10. 10. 2026 vestavěným nástrojem imagegen, bez externího API. Jde o vizualizaci návrhu, nikoli fotografii existující realizace.
- `vista-daylight.png`: denní varianta návrhu Vily Vista, 1774 × 887 px. Vytvořeno vestavěným nástrojem imagegen úpravou dřívější vizualizace vily. Nejde o fotografii existující realizace.

Zadání pro generování: premium photorealistic architectural exterior photograph, full single-storey contemporary bungalow in three-quarter perspective, low-pitched dark tiled hipped roof, warm off-white stucco, one conventional double-leaf window and anthracite entrance door at left, expansive floor-to-ceiling sliding glazing at right, continuous frameless structural glass corner with a slim silicone joint and no opaque corner column, subtle garden reflections, pale paved patio and lawn, overcast daylight, no people, logos or labels, entire house visible in landscape 4:3 composition.

Zadání denní varianty Visty (shrnutí): zachovat architekturu luxusní patrové vily, dvoupodlažní prosklené atrium, rohový portál, terasu se skleněným zábradlím, kamenný vstup, zahradu a úhel pohledu. Změnit osvětlení na jasný den s modrou oblohou, neutrálním slunečním světlem a přirozenými stíny; vypnout večerní umělé osvětlení. Fotorealistické materiály a odrazy, bez osob, textů a log.

Obrázky slouží jako podklad. Nezávislé geometrické masky a fotografické stínování jsou definované v `data/linaPhoto.ts`, `data/ariaPhoto.ts` a `data/vistaPhoto.ts`; barvení se nevztahuje na celý obrázek ani na skla.
