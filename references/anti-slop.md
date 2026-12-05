# Anti-AI-slop for motion graphics

The tells that make a frame look machine-made, and the fix for each. This is the list to run before
delivery — it is deliberately blunt.

## Composition

| tell | fix |
| --- | --- |
| subject floats in a margin | full-bleed ground; subject stands on something |
| empty bottom third | foreground silhouettes, strata, light spill |
| everything centred and symmetric | off-centre subject, asymmetric props |
| eight scenes = eight cards | one world, one camera, continuity |
| decorative dots/rings with no meaning | delete, or give them a reason |
| "data" panels with random bars | either real data or no panel |

## Illustration

| tell | fix |
| --- | --- |
| emoji face | hair mass, fringe, ear, nose, shoulders |
| limbs as uniform tubes | filled limbs, tapered, rim light |
| flat single-tone ground | value ladder + strata + scatter |
| evenly spaced grass | `rnd()` scatter, 40 % skip |
| black rectangle "void" | V-crack, fog, roots, lit lip |
| every object the same weight | silhouette hierarchy: one dominant shape |

## Motion

| tell | fix |
| --- | --- |
| every element bounces | one accent per beat, no bounce by default |
| zoom on every cut | camera move per scene, transitions are wipes or continuity |
| objects slide in from off-screen forever | anticipation → action → settle |
| character moonwalks | phase = distance / measured stride |
| pose snaps | `amp` channel, 8–16 frame settle |
| static frame for 3 s | slow push, drift, secondary motion |

## Type

| tell | fix |
| --- | --- |
| three fonts | two: display + UI |
| paragraph on screen | one big word, caption carries the sentence |
| fade-in text | mask reveal |
| text over a busy area | move the text or the object; never "add a shadow" |
| caption repeats the headline | delete one |

## Audio

| tell | fix |
| --- | --- |
| bed as loud as the voice | duck 10–12 dB |
| SFX on every movement | only on cuts, landings, impacts |
| loudness all over the place | master to −16 LUFS, TP ≤ −1 |
| silence at the end | tail the timeline, hold the final frame |

## Process

| tell | fix |
| --- | --- |
| "QA passed" with no evidence | paste the ffprobe/ebur128 lines |
| claims about playback never watched | say so |
| benchmarks without a machine | publish settings, not numbers |
