# Lessons — 22 mistakes from V1 to the approved cut

Every row was a real failure during four revisions of a delivered 52-second reel. Read this before
drawing anything; it is the most expensive page in the repository.

| # | Symptom | Cause | Fix |
| --- | --- | --- | --- |
| M1 | every scene looks like a dashboard | a shared 1080×1130 "art band" + 250 px stage offset | full 1080×1920 canvas; migrate scenes one at a time with an `offset` prop |
| M2 | full-canvas art still ends in a flat bar | the backdrop painted a solid gradient over the bottom third | repaint the backdrop as a caption pool only (transparent above ~y 1650) |
| M3 | character reads as sausages on a stick | bent limbs as thick round-capped strokes, tiny head, no jacket | filled torso path, 0.06 H limbs, head 0.078 H, pack + beanie + boots |
| M4 | character reads as a mattress | a blanket/fabric mass drawn over the body | never put cloth over the silhouette; show the body |
| M5 | face reads as an emoji sticker | circle + two dots + smile at 800 px | hair mass, fringe, ear, nose, shoulders, cheek light |
| M6 | ground looks like a chart line | flat polygon with a bright accent stroke | soft lit rim + strata + rocks + dark foreground band |
| M7 | grass looks like a picket fence | evenly spaced tufts, uniform height | `rnd()` scatter, 35–45 % draw probability, 2–6 blades per clump |
| M8 | chasm looks like a road / black tower | widening black trapezoid to the bottom edge | narrow V crack, fog, roots over the lip, tipped slivers |
| M9 | a climb looks flat | camera y follows the ground 1:1 | `RISE` factor (0.55) so part of the elevation shows on screen |
| M10 | feet slide on the ground | phase advanced by time, not distance | `phase = travelledPx / STRIDE`, STRIDE measured from the rig |
| M11 | pose snaps when the character stops | switching a pose enum on a frame | `amp` 0..1 scaling swing/knee/arm, eased over 8–16 frames |
| M12 | the progress bar vanished | chrome drawn before a full-bleed stage | art first, then shutter, top bar, captions |
| M13 | two competing lines of copy | the caption repeated as a scene note | one line of copy, one place |
| M14 | kicker collides with the platform bar | kicker at y 96, bar occupies 0–165 | kickers at y ≥ 205; measure the bar |
| M15 | type sits on the moon | both placed by feel | check bounding boxes: circle vs cap-height rect |
| M16 | a "final" render is silent | the preview composition had no audio and was used for delivery | delivery composition must contain the audio; verify both streams |
| M17 | "audio is 3 dB quiet" panic | the engine applies a constant gain to the stem | compare 1 s windows: constant = fine, varying = bug |
| M18 | a timeline edit disappears | hand-edited JSON, then the generator ran in CI | patch the generator constant, rebuild, diff cues/beats |
| M19 | reading time too short | the film ended on the last word | generator tail + 0.8 s held final frame |
| M20 | "QA passed" that wasn't | numbers reported as if playback had been watched | state what was not verified; sample frames from the encoded file |
| M21 | regressions when patching | shell quoting mangled multi-line TS/JSON edits | surgical Python patch scripts, then `tsc --noEmit` |
| M22 | preview ≠ delivery | previews at 540×960 and without audio | final render at delivery resolution with audio; previews only for direction |

## The three meta-lessons

1. **The wrapper decides the look.** Before redrawing anything, audit the canvas, the stage offset and
   the draw order. Four of the eleven "art problems" were one wrapper.
2. **The silhouette is the design.** If it does not read as a black shape in one second, detail is
   wasted effort.
3. **Time is the deliverable.** A beautiful scene nobody watches at 0:12 is worth less than an honest
   beat that lands on the word.
