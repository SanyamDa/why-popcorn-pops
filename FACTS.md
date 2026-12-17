# Fact sheet: Why popcorn pops

Every claim on the page, and where it comes from. Numbers marked **[computed]** are calculated by the page's own code (`model.js`) or by hand from the formulas given here. "In the model" and "in the game" numbers are produced by the simulation and are not facts about real popcorn.

Unit conversions used throughout (NIST SP 811, Appendix B.8): 1 atm (standard atmosphere, air pressure at sea level) = 101.325 kPa (kilopascals); 1 bar = 100 kPa; 1 psi (pound-force per square inch) = 6.894757 kPa; 1 MPa (megapascal) = 1,000 kPa. °C = (°F − 32) / 1.8.

## The kernel

| Claim | Source |
|---|---|
| Popcorn is a whole grain made of three parts: the germ, the endosperm (starch) and the pericarp, also called the hull. | Popcorn Board, "What Makes Popcorn Pop?" and "Corny Facts". |
| The pericarp is made of cellulose. The endosperm is made of soft and hard starch granules. | Popcorn Board, "From Seed to Snack". |
| Scientific name *Zea mays everta*; of the four common types of corn (sweet, dent, flint, popcorn) only popcorn pops. Other types of dried corn may burst open slightly when heated. | Popcorn Board, "What Makes Popcorn Pop?", "Different Types of Corn". Virot & Ponomarenko 2015 ("other types of corn also produce flakes, such as flint corn or dent corn, but in a far less impressive extent"). |
| Popcorn's hull "has just the right thickness to allow it to (eventually) burst open". Page attributes to the Board both this quote and that the hull is what sets popcorn apart and is thicker than other corn's; it calls the hull "thin" only in absolute terms (0.16 mm). | Popcorn Board, "What Makes Popcorn Pop?" ("Popcorn differs from other types of corn in that its hull has just the right thickness…") and "Corny Facts" ("it has a thicker pericarp/hull"). |
| Units defined on the page: kg/m³ "kilograms per cubic metre"; m/s² "metres per second, every second"; ms "milliseconds, thousandths of a second" (first used in the Stage 5 intro); "hybrid" defined as "varieties bred by crossing two parent lines". | Definitions. |
| Measured kernel (41 kernels, means): hull thickness 160 ± 40 µm (micrometres), radius 3.1 ± 0.2 mm, mass 172 ± 30 mg, density 1,300 kg/m³. | Virot & Ponomarenko 2015, Table 1. |
| 160 µm = 0.16 mm; hull thickness is about 1/19 of the radius (0.16 / 3.1 = 0.052). | **[computed]** |
| Pieces of popcorn contain around 20 mg of water. | Virot & Ponomarenko 2015 (citing Hallauer 2001). |
| Page: "about 14% of the kernel's weight, or some 24 mg (milligrams) in a kernel weighing about 170 mg". | **[computed]** 0.14 × 172 mg = 24.1 mg, using Virot & Ponomarenko's mean mass (Table 1) and the 14% optimum; consistent with their "around 20 mg". |
| The Popcorn Board is described on the page as "a US industry group". | The Popcorn Board's own site (popcorn.org), which describes itself as the industry's board. |
| Popcorn needs 13.5–14% moisture to pop well (Popcorn Board). In a lab test of four hybrids popped at 10, 12, 14, 16, 18 and 20% moisture, 14% gave the largest popping volume and fewest unpopped kernels (Srdić et al. 2018). | Popcorn Board, "What Makes Popcorn Pop?", "Preparing Perfect Popcorn". Srdić et al. 2018. |

## Heating and pressure

| Claim | Source |
|---|---|
| Above 100 °C the water inside reaches equilibrium at its vapour pressure, "as in a pressure cooker"; above a critical vapour pressure the hull breaks. | Virot & Ponomarenko 2015 (Introduction, citing Hoseney et al. 1983). |
| The hard hull traps the moisture, so its pressure rises until it reaches the yield point of the shell. | Hong & Both 2001 (arXiv version). Popcorn Board, "From Seed to Snack" ("Because the pericarp or hull is hard and flinty, pressure builds up within the kernel"). |
| Just before the kernel bursts, only a small part of its water (less than 1 mg of about 20 mg) is vapour; the rest is still liquid. | Virot & Ponomarenko 2015. |
| Page: "The rest is liquid water far hotter than it could ever get in an open pan." Water in an open pan (1 atm) boils at 100 °C; inside the kernel it reaches about 170–180 °C. | **[computed]** IF97: vapour pressure is 1.00 atm at 100 °C. Popping temperatures from Virot & Ponomarenko 2015. |
| Vapour pressure of pure water: 1.00 atm at 100 °C, 4.7 atm at 150 °C, 7.8 atm at 170 °C, 9.9 atm at 180 °C, 15.3 atm at 200 °C. | **[computed]** IAPWS-IF97 saturation-pressure equation (IAPWS R7-97(2012), Region 4, Eq. 30, Table 34 coefficients), `steamAtm()` in model.js. Code checked against IF97 Table 35 test values (300 K → 0.00353658941 MPa; 500 K → 2.63889776 MPa; 600 K → 12.3443146 MPa): matches. 180 °C → 1.0026 MPa = 9.90 atm. |
| Near 172 °C the vapour pressure doubles in about 31 °C (8.2 atm at 172 °C → 16.4 atm at 203 °C). Page rounds: "roughly doubles every 30 °C". | **[computed]** `steamTemp(2 × steamAtm(172))` = 203.2 °C. |
| Virot & Ponomarenko's oven test: microwaveable popcorn from one lot, placed in an oven at temperatures rising in 10 °C steps, 5 minutes each, 50 tests: 34% popped at 170 °C (17 of 50), 96% at 180 °C (48 of 50). Critical temperature about 180 °C, consistent with earlier measurements of 177–187 °C. | Virot & Ponomarenko 2015, section 2, Fig. 1. |
| Average temperature at the centre of kernels when they burst in a hot-air popper: 187 °C (14% moisture kernels). Individual kernels took 35–120 s to pop. | Roshdy, Hayakawa & Daun 1984 (abstract). |
| Byrd & Perona's popping-rate model assumes heat flows into a kernel by Newton's law of cooling and that kernels have a distribution of critical pressures. It predicts minimum popping temperatures of 181 ± 2 °C in oil and 187 ± 2 °C in air. | Byrd & Perona 2005 (abstract). |
| Page: "So the hull's exact strength barely moves the popping temperature." | Virot & Ponomarenko 2015 ("explains why the critical temperature weakly depends on the resistance and geometry of the pericarp"). |
| Page: "Get that strength wrong by a factor of two, they note, and the predicted popping temperature moves by only about 15%." | Virot & Ponomarenko 2015 ("a 100% underestimation of p_c … only results in a 15% underestimation of T_c (°C)"). |
| Hull treated as a thin-walled pressure vessel: the hull fails when the stress in it exceeds its ultimate strength, about 10 MPa. With t = 160 µm and R = 3.1 mm this gives a critical pressure of about 10 bar. | Virot & Ponomarenko 2015, section 2. **[computed]** thin-walled sphere, p = 2σt/R = 2 × 10 MPa × 0.16 / 3.1 = 1.03 MPa ≈ 10 bar ≈ 9.9 atm (reproduces the paper's "p_c ∼ 10 bar"). |
| Because the critical temperature depends only logarithmically on hull strength, underestimating the critical pressure by 100% (a factor of 2) underestimates the critical temperature by only 15%. This explains why kernels pop at about the same temperature. | Virot & Ponomarenko 2015 (Clausius–Clapeyron argument). |
| Same point with the IF97 curve: a hull that gives way at 5 bar would pop at 152 °C; at 10 bar, 180 °C; at 20 bar, 212 °C. | **[computed]** `steamTemp()`; 5 bar = 4.93 atm → 151.8 °C; 10 bar = 9.87 atm → 179.9 °C; 20 bar = 19.74 atm → 212.4 °C. |
| Like-for-like comparison on the page: Wu & Schwartzberg's 110–120 psi are absolute (psia) = 7.5–8.2 atm. Virot & Ponomarenko's ~10 bar is a pressure difference across the hull; adding the 1 atm outside gives about 10.9 atm absolute ("about 11 atm"). The Popcorn Board's 135 psi (9.2 atm) does not say whether it is absolute or a difference (page: "without saying which way it counts"). Page: "roughly 7 to 11 times the air pressure around you". | **[computed]** 10 bar = 9.87 atm; + 1 = 10.87 atm. Sources as below. |
| Pressure estimates at the moment of popping: 758–827 kPa (110–120 psi absolute) inside popcorn at the instant of popping, inferred by Wu & Schwartzberg 1994 from vapour pressures they measured for cornstarch and popcorn grits heated in a closed system (page: "One team measured the steam pressure of heated popcorn grits in a sealed vessel and put the pressure inside a kernel at the moment of popping at 110–120 psi"); about 10 bar from hull strength (Virot & Ponomarenko 2015); 135 psi (Popcorn Board). | Sources as listed. **[computed]** 758 kPa = 7.5 atm; 827 kPa = 8.2 atm; 10 bar = 9.9 atm; 135 psi = 930.8 kPa = 9.2 atm. Page: "range from about 7.5 to 10 atm" and "seven to ten times the air pressure around you". |
| Popcorn Board says the kernel heats to about 347 °F and the pressure inside reaches 135 psi before bursting the hull; the steam inside "changes the starch inside each kernel into a superheated gelatinous substance". | Popcorn Board, "What Makes Popcorn Pop?". **[computed]** 347 °F = 175 °C. Not quoted on page except 135 psi. |

## Bursting and foam

| Claim | Source |
|---|---|
| As the kernel heats, the starch inside softens to a jelly-like consistency; starch softened this way is called gelatinized. | Quinn, Hong & Both 2005 ("the starch inside develops a jelly-like consistency"). Popcorn Board, "Corny Facts" ("The inside starch becomes gelatinous while being heated; when the hull bursts, the gelatinized starch spills out"). |
| Page: "With the pressure gone, the superheated water boils all at once, and the steam it makes puffs the soft starch into a foam." Before bursting, most of the ~20 mg of water is still liquid at about 170–180 °C, in equilibrium with its vapour (less than 1 mg is vapour); at 1 atm water boils at 100 °C, so once the pressure drops the liquid is far above its boiling point and turns to steam. The steam generated this way drives the expansion ("vapor-induced puffing"). | Virot & Ponomarenko 2015 (liquid and vapour phases; less than 1 mg vapour). IF97 (**[computed]** 1.00 atm at 100 °C). Wu & Schwartzberg 1994 (title and topic: vapour-induced puffing of popcorn). Hong & Both 2001 and Quinn et al. 2005 (the water vapour inside rapidly expands, "taking the jelly-like starch with it"). |
| When the hull breaks, the starch granules expand adiabatically (too fast to exchange heat) and form a spongy flake. The expansion stops when the pressure of the gas reaches that of the surrounding air. | Virot & Ponomarenko 2015. Hong & Both 2001. Quinn et al. 2005. |
| When the hull bursts, the gelatinized starch spills out and cools, giving popcorn its shape. | Popcorn Board, "Corny Facts". |
| Kernel → flake: radius 3.1 → 6.5 mm; density 1,300 → 160 kg/m³; mass 172 → 165 mg. "Popcorn becomes two times larger and eight times less dense." | Virot & Ponomarenko 2015, Table 1 and Fig. 2. |
| Radius × 2.1 means volume × 9.2; the mass lost is 7 mg (about 4%). | **[computed]** (6.5/3.1)³ = 9.22; 172 − 165 = 7 mg; 7/172 = 4.1%. |
| The page says the starch foam "cools and sets as it spills out" and that the flake is "blown full of holes by the kernel's own water". | Popcorn Board ("the gelatinized starch spills out and cools"). Virot & Ponomarenko 2015 ("spongy flake"; Table 1 densities). |
| Lowering the pressure around the kernel should make the flake bigger, because the expansion runs until inside pressure meets outside pressure; experiments in a pot pumped down with a vacuum pump found a significant increase in average flake size. | Hong & Both 2001. Quinn, Hong & Both 2005 (abstract and experiment). |

## The jump

| Claim | Source |
|---|---|
| High-speed film at 2,900 frames per second of a kernel on a 350 °C hot plate (room 20 °C). A flake forms after about 1 minute on the plate. | Virot & Ponomarenko 2015, section 3. |
| Sequence: the hull fractures and starch begins to expand (snapshot at 6.9 ms); a "leg" of starch forms and is compressed on the plate (13.8 ms); the leg bounces and the kernel jumps (20.7 ms). No motion during the ejection of vapour: no rocket effect. | Virot & Ponomarenko 2015, Fig. 3a and text. |
| One frame at 2,900 frames per second lasts 0.34 ms; 6.9 ms is 20 frames. | **[computed]** 1/2900 s = 0.345 ms; 6.9 / 0.345 = 20. |
| Slow-motion replay: frames 0–90 (0–31.0 ms). Key frames 20, 40, 60 = 6.9, 13.8, 20.7 ms. In flight, the drawing uses a take-off speed of 0.44 m/s (the speed for a 1 cm hop, √(2gh)) and a spin of 19 turns per second; 1 mm ≈ 5 art pixels. | **[computed]** √(2 × 9.81 × 0.01) = 0.443 m/s. Spin rate from Virot & Ponomarenko 2015. The art is illustrative, as stated in the caption. |
| Jump energy about 20 µJ (microjoules); initial acceleration about 200 m/s²; jump height of order 1 cm; rotation rate about 19 turns per second (initial). Popcorn jumps from a few millimetres to several centimetres high. | Virot & Ponomarenko 2015. |
| 200 m/s² is about 20 times the acceleration of gravity (9.81 m/s²). | **[computed]** 200 / 9.81 = 20.4. |
| Popcorn is "midway" between explosive plants (which use fracture) and jumping animals (which use legs as springs). | Virot & Ponomarenko 2015 (abstract). |
| The somersault is compared with a running gymnast's (about 300°). | Virot & Ponomarenko 2015. Not quoted numerically on the page. |

## The sound

| Claim | Source |
|---|---|
| Three candidate causes considered: the cracking of the hull, the rebound on the ground, the release of pressurized water vapour. | Virot & Ponomarenko 2015, section 4. |
| Method: microphone 30 cm away, synchronized with a 2,000 frames-per-second camera. | Virot & Ponomarenko 2015. |
| Recording: the kernel first opens without emitting any sound. 100 ms later a second fracture starts; the pop starts 6 ms after that (at 106 ms), lasts about 50 ms, has no clear dominant frequency, and has sharp bursts at 110, 115 and 121 ms. The sound occurs before any jump. Most fractures are not correlated with any sound. | Virot & Ponomarenko 2015, Fig. 6 and text. |
| The sound timeline on the page is a sketch: it places a 50 ms pop starting at 106 ms with taller bars at 110, 115 and 121 ms, after crack markers at 0 and 100 ms, and marks the kernel as on the plate until the pop starts. The "Hear a pop" sound is synthesized in the browser from filtered noise (about 55 ms), not a recording. | Timings from Virot & Ponomarenko 2015, Fig. 6. Sound: code in stage.js (stated in the caption). |
| Stage 6 heading: "The pop is probably steam escaping, not the shell cracking" (hedged because the authors only propose it). | Virot & Ponomarenko 2015. |
| The authors "propose" that the pop is caused by the release of water vapour; the pressure drop excites cavities inside the popcorn like an acoustic resonator; the same scenario has been applied to the pop of a champagne cork. | Virot & Ponomarenko 2015. Page uses "propose" / "best explanation", not "proved". |

## Why some kernels don't pop

| Claim | Source |
|---|---|
| "Old Maids" is an old-fashioned name for kernels that fail to pop. | Popcorn Board, "Preparing Perfect Popcorn". |
| Losing moisture matters: an entire percentage point can be lost if kernels are left uncovered on a hot day; a loss of 3 percentage points can render popcorn unpoppable; store in an airtight container, avoid the refrigerator (it can dry kernels). | Popcorn Board, "Preparing Perfect Popcorn" (storage tips). |
| If the kernels are too dry, the internal pressure does not get high enough to break the hull. If too wet, the hull softens and cracks prematurely (page: "extra water softens the hull, so it cracks too early"). | Quinn et al. 2005 (section 3). Srdić et al. 2018 (citing Hoseney et al. 1983: lower moisture → not enough pressure; higher → softens the pericarp). |
| If kernels are heated gradually, starting at low heat, the hull softens and cracks, letting moisture escape slowly rather than popping. Heat the kernels rapidly. | Quinn et al. 2005 (section 3). |
| Uneven heating can give a burnt unpopped kernel, or a semi-popped kernel burnt on one side. | Quinn et al. 2005. |
| Moisture loss during heating increases the number of unpopped kernels. Hybrids whose pericarp cellulose became more crystalline when heated with water held moisture better and left fewer unpopped kernels (correlation r = 0.826). | Tandjung et al. 2005 (abstract). |
| Page: "In a dry kernel, more of the water is clinging to the starch … Water that clings pushes less, so a dry kernel builds less pressure at the same temperature and may never reach its hull's limit." | FDA (bound water, water activity as a vapour-pressure ratio). Quinn et al. 2005 ("If the kernels are dry, the internal pressure does not get high enough to break through the pericarp"). The "bigger share bound when drier" step is the general sorption-isotherm idea the FDA guide describes, not a popcorn measurement. |
| Water activity: the ratio of the vapour pressure of water in a food to that of pure water. Part of the water in food is strongly bound, e.g. to hydroxyl groups of polysaccharides (such as starch). Water activity increases with temperature. | FDA, "Water Activity (aw) in Foods". |
| Srdić et al. 2018, average of four hybrids: popping volume (cm³ of popcorn per gram of kernels) and % unpopped at each moisture: 10% → 15.28 cm³/g, 3.17%; 12% → 27.36, 1.13%; 14% → 33.56, 0.62%; 16% → 19.25, 5.91%; 18% → 11.0, 15.07%; 20% → 8.57, 21.79%. | Srdić et al. 2018, text and Fig. 1. The 10% and 18% volumes (15.28, 11.0) are read from the data labels of Fig. 1; the other values also appear in the text. Note: one sentence in the paper's text gives 0.62% unpopped for 12%, contradicting its own Fig. 1 and conclusion (0.62% at 14%, 1.13% at 12%); the page uses the figure/conclusion values. |
| At 10% moisture kernels made less than half the popcorn volume they made at 14% (15.28 vs 33.56 cm³/g, 46%), yet only 3.17% stayed unpopped. | **[computed]** 15.28 / 33.56 = 0.455. |
| In the same study, more moisture than 14% hurt more than the same amount less (20%: 21.79% unpopped; 10%: 3.17%). | Srdić et al. 2018 ("higher moisture content at popping is less favourable … than to the same extent less moisture content"). |
| Kernels damaged with a razor (tip cap removed, or a cut or slice about 2 mm into the endosperm or germ) all still popped, but with expansion volumes 9.1–47.5% smaller than undamaged kernels, and popped faster (12.2–24.0 s vs 30.9–34.6 s). | Singh et al. 1997 (abstract). |
| In one lab study of a butterfly-type hybrid popped in a microwave, 7.6 ± 1.4% of kernels remained unpopped. | Sweley, Rose & Jackson 2011 (abstract). Not quoted on the page. |

## Shapes

| Claim | Source |
|---|---|
| Popcorn pops in two basic shapes, butterfly and mushroom. Butterfly: very irregular shape with large bumps ("wings"), light and crispy but breaks easily. Mushroom: spherical centre with a rough surface, sturdy enough to stir when adding flavourings or coatings. | Popcorn Board, "Corny Facts". |
| Flakes from one butterfly-type hybrid sorted by the directions they expanded in: 9.0% one-sided (unilateral), 71.2% two-sided (bilateral), 12.3% many-sided (multilateral); 7.6% unpopped. Expansion volumes 28.6, 43.0 and 53.5 cm³/g respectively. | Sweley, Rose & Jackson 2011 (abstract). |
| In a comparison of one spherical-flake hybrid with one butterfly-flake hybrid, the butterfly hybrid had more elongated kernels (length-to-width 1.4 vs 1.3) and different starch; the authors conclude flake pattern is associated with several coordinated differences "rather than a single factor", and call for more genotypes. | Ma et al. 2026 (abstract). |
| Popcorn differs from other types of corn in having a thicker pericarp/hull, which lets pressure from the heated water build until it bursts (page: "popcorn's is thicker, so pressure can build until it bursts"). | Popcorn Board, "Corny Facts". |
| No popcorn is completely hull-less; some varieties are bred so the hull shatters on popping and looks hull-less. | Popcorn Board, "Corny Facts" and "FAQs". |

## Cooking advice used in the game

| Claim | Source |
|---|---|
| Best popping temperature 400–460 °F; oil burns at 500 °F; if the oil starts to smoke it's too hot. Corn begins to pop within 3 minutes. When popping slows, wait until you can count 2 seconds between pops, then take the pan off the heat. Steam may burn. | Popcorn Board, "Preparing Perfect Popcorn". **[computed]** 400 °F = 204 °C; 460 °F = 238 °C; 500 °F = 260 °C. |

## The main game (model.js)

| Claim | Source |
|---|---|
| The scanner labels this "Steam": the pressure of the water vapour inside the hull. Inside pressure at the burst is shown as burst pressure + 1 atm (the air outside). |  Model/display choice, explained on the page. |
| Steam pressure inside a kernel = pure water's vapour pressure (IF97) × a moisture factor. The factor is 1 at 13.5% moisture or more, and falls by 0.09 per percentage point below that (0.73 at 10.5%). This factor is a made-up smooth rule standing in for water activity, not a measurement. | Model choice, stated on the page. Idea: FDA water activity. |
| Each kernel bursts when the pressure inside exceeds the pressure outside (1 atm) by its own burst pressure. Burst pressures follow a normal spread fitted so that, held long enough, 34% of fresh kernels pop at 170 °C and 96% at 180 °C (Virot & Ponomarenko's oven test). Fitted mean 7.2 atm above outside pressure, spread (standard deviation) 0.96 atm. A typical kernel pops at 172 °C. Page states these as model values: "In the model, a typical hull gives way when the steam inside pushes 7.2 atm harder than the air outside, at about 172 °C", "Fitted to that oven test, the game's middle kernel pops at 172 °C; by 180 °C, 96% have gone", and the thermometer key "Typical kernel pops (model), 172 °C". | **[computed]** `BURST` in model.js (probit fit through the two points); `popTemp(7.21)` = 172.1 °C. Distribution of critical pressures: Byrd & Perona 2005. |
| A hull twice as strong as the typical one (14.4 atm above outside) pops at about 200 °C, 28 °C hotter. The steam's pressure at bursting goes from 8.2 to 15.4 atm, ×1.88 ("nearly doubles"). | **[computed]** `popTemp(2 × 7.21)` = 200.3 °C; 15.43 / 8.21 = 1.88. Page shows these live; the °C difference is taken between the rounded temperatures (200 − 172 = 28). |
| Steam gauge slider: hull strength 3–20 atm. A 3 atm hull pops at about 144 °C; a 20 atm hull at about 216 °C. | **[computed]** `popTemp()`. |
| Kernel temperature follows Newton's law of cooling toward the pan temperature, with a time constant of 17.6–27.5 s (22 s × 0.8–1.25, random per kernel). Pan follows the burner setting with a 12 s time constant. Burner settings 1–8 aim the pan at 100, 140, 170, 190, 210, 230, 250, 280 °C. | Model choices. Newton's law of cooling as in Byrd & Perona 2005. |
| Every hull lets some water out as the pressure builds: leaky hulls lose 0.04 percentage points of moisture per second for each atm of overpressure; tight hulls (labelled "Tight" in the scanner) 0.003. Page: "Every hull lets a little water out as the pressure builds, and leaky hulls lose it much faster, both at made-up rates." Fresh and stale bags have 5% leaky kernels (2 of 40); the leaky bag 60% (24 of 40). Moisture: fresh and leaky bags 14.0 ± 0.4%, stale bag 10.5 ± 0.6%. | Model choices (illustrative), stated on the page. Mechanism: Tandjung et al. 2005; Quinn et al. 2005. Stale bag 10.5%: about 3.5 points below 14%, the loss the Popcorn Board warns can make popcorn unpoppable. |
| Burning: anything on a pan above 260 °C for 6 s of game time is burnt. | Game rule, stated on the page. 260 °C from Popcorn Board (oil burns at 500 °F). |
| Score: 100 points per popped kernel minus 100 per burnt one, never below 0, plus a 500-point timing bonus for serving 2–4 s (game time) after the last pop, a game rule built on the Popcorn Board's "2 seconds between pops" advice. Hi score kept per bag in the browser's local storage. | Game rule (code). |
| End-of-round messages are chosen from the round's own numbers: time above the smoke line, the pan's peak temperature, time since the last pop (compared with the Popcorn Board's 2-second rule), and how many unpopped kernels had leaky hulls. The "typical kernel pops at about 172 °C" figure is `popTemp(BURST.mean)`. | Code (`verdict()` in stage.js). |
| The burst-pressure fit applies to kernels at 13.5% moisture or more. Fresh-bag kernels are drawn from 14.0 ± 0.4%, so a few sit just below 13.5% and push very slightly less (factor ≥ 0.9 for kernels above 12.4%). | Model choice. |
| The game clock runs at double speed. | Code (`SPEED = 2` in stage.js). |
| HUD sweet zone 204–238 °C and smoke line 260 °C. | Popcorn Board (converted). |
| Default play (burner 5, 210 °C, fresh bag) in the model: first pops after about 40 s of game time. Seeds vary per round. | **[computed]** test runs of `step()`. Page does not quote round results; it shows them live. |
| Burner 3 (170 °C) with a fresh bag: few kernels pop in the model, because the pan never gets far past the temperature where a typical kernel pops (172 °C). | **[computed]** test run: 5 of 40 popped after 200 s. Page: "Try burner 3 and few kernels make it." |
| Stale bag at burner 4 (190 °C): most kernels stay unpopped in the model; at burner 5 or above most pop. | **[computed]** test run: 7 of 40 at burner 4; 38 of 40 at burner 5. |
| Leaky bag: faster heat saves more kernels in the model (burner 5: 18 of 40; burner 7: 30 of 40). | **[computed]** test runs, seed 11. Page wording is qualitative. |

## Simplifications stated on the page

- Main game (page wording): "each kernel has one temperature, which creeps toward the pan's. The steam inside follows the measured vapour-pressure curve of pure water, scaled down for drier kernels by a made-up factor. Each hull bursts at its own pressure, spread so that the model matches one oven test (34% popped at 170 °C, 96% at 180 °C). Every hull lets a little water out as the pressure builds, and leaky hulls lose it much faster, both at made-up rates. The way extra water softens a hull isn't modelled. Burning is a game rule: 6 seconds on a pan above 260 °C. The clock runs at double speed." Flake shapes and jump arcs are decoration.
- Steam curve: pure water's vapour pressure; a kernel with 14% moisture or more.
- Slow-motion pop: drawn to the frame times reported by Virot & Ponomarenko (2015); the art and the flight path are ours, not traced from their film.
- Before/after figure: kernel drawn as a disc of radius 3.1 mm and flake as a lumpy ball of mean radius 6.5 mm, to scale (stated in the caption), with a 5 mm scale bar. The cutaway is not to scale (stated).
- Moisture chart: measured averages from one study of four hybrids (Srdić et al. 2018), not the model.

## Sources (DOIs checked with tools/check-dois.sh; other URLs checked with curl)

1. E. Virot & A. Ponomarenko, "Popcorn: critical temperature, jump and sound," *Journal of the Royal Society Interface* 12(104), 20141247 (2015). https://doi.org/10.1098/rsif.2014.1247 (full text read via PMC4345489)
2. J. E. Byrd & M. J. Perona, "Kinetics of popping of popcorn," *Cereal Chemistry* 82(1), 53–59 (2005). https://doi.org/10.1094/CC-82-0053 (abstract)
3. T. H. Roshdy, K. Hayakawa & H. Daun, "Time and temperature parameters of corn popping," *Journal of Food Science* 49(5), 1412–1414 (1984). https://doi.org/10.1111/j.1365-2621.1984.tb12810.x (abstract)
4. J. Wu & H. G. Schwartzberg (listed by Crossref as "Johnny Wu"), "Determination of vapor pressure in vapor-induced puffing," *AIChE Journal* 40(1), 160–165 (1994). https://doi.org/10.1002/aic.690400118 (abstract)
5. D. C. Hong & J. A. Both, "Controlling the size of popcorn," *Physica A* 289, 557–560 (2001). https://doi.org/10.1016/S0378-4371%2800%2900542-2 (read via arXiv cond-mat/0005360)
6. P. V. Quinn, D. C. Hong & J. A. Both, "Increasing the size of a piece of popcorn," *Physica A* 353, 637–648 (2005). https://doi.org/10.1016/j.physa.2005.02.013 (read via arXiv cond-mat/0409424)
7. A. S. Tandjung, S. Janaswamy, R. Chandrasekaran, A. Aboubacar & B. R. Hamaker, "Role of the pericarp cellulose matrix as a moisture barrier in microwaveable popcorn," *Biomacromolecules* 6(3), 1654–1660 (2005). https://doi.org/10.1021/bm049220l (abstract)
8. J. Srdić, Z. Pajić et al., "The influence of moisture content on popping traits in popcorn," *Journal on Processing and Energy in Agriculture* 22(4), 184–187 (2018). https://doi.org/10.5937/jpea1804184s (open access)
9. V. Singh, N. L. Barreiro, J. McKinstry, P. Buriak & S. R. Eckhoff, "Effect of kernel size, location, and type of damage on popping characteristics of popcorn," *Cereal Chemistry* 74(5), 672–675 (1997). https://doi.org/10.1094/CCHEM.1997.74.5.672 (abstract)
10. J. C. Sweley, D. J. Rose & D. S. Jackson, "Composition and sensory evaluation of popcorn flake polymorphisms for a select butterfly-type hybrid," *Cereal Chemistry* 88(3), 321–327 (2011). https://doi.org/10.1094/CCHEM-09-10-0129 (abstract)
11. Ma et al., "Starch characteristics of popcorn endosperms with different flake patterns," *Journal of Food Science* 91 (2026). https://doi.org/10.1111/1750-3841.71540 (abstract)
12. IAPWS, "Revised Release on the IAPWS Industrial Formulation 1997 for the Thermodynamic Properties of Water and Steam" (IAPWS R7-97(2012)), Region 4, Eq. 30 and Tables 34–35. https://iapws.org/technical-guidance/release/IF97-Rev
13. US Food and Drug Administration, "Water Activity (aw) in Foods," Inspection Technical Guide 39 (1984). https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/inspection-technical-guides/water-activity-aw-foods
14. The Popcorn Board, "What Makes Popcorn Pop?" https://www.popcorn.org/All-About-Popcorn/What-Makes-Popcorn-Pop
15. The Popcorn Board, "Preparing Perfect Popcorn." https://www.popcorn.org/Recipes/Preparing-Perfect-Popcorn
16. The Popcorn Board, "Corny Facts." https://www.popcorn.org/All-About-Popcorn/Corny-Facts
17. The Popcorn Board, "From Seed to Snack." https://www.popcorn.org/All-About-Popcorn/From-Seed-to-Snack
18. The Popcorn Board, "Different Types of Corn." https://www.popcorn.org/All-About-Popcorn/Different-Types-of-Corn
19. The Popcorn Board, "FAQs." https://www.popcorn.org/All-About-Popcorn/FAQs
20. NIST, *Guide for the Use of the International System of Units* (SP 811), Appendix B.8, conversion factors. https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8

Notes on sources:
- The Popcorn Board is a US industry body (checked-in claims are about cooking, storage, names and shapes, and one pressure figure, which the page sets beside the peer-reviewed estimates).
- Hoseney, Zeleznak & Abdelrahman 1983 ("Mechanism of popcorn popping", *J. Cereal Sci.* 1, 43–52, https://doi.org/10.1016/S0733-5210%2883%2980007-1) is the classic study; we could not read it, so the page cites it only through Virot & Ponomarenko and Srdić et al., who summarise it. It is not listed as a page source.
- Several papers were read only as abstracts (marked above). No claim on the page goes beyond what the abstract says.
