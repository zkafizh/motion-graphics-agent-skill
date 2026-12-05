# Contributing

Thanks for improving this. It exists because a real project failed its way into a working system —
contributions that come from another real render are the most valuable kind.

## What belongs here

| yes | no |
| --- | --- |
| a rule you broke and then fixed, with the before/after | a prompt you think sounds good |
| code that rendered a file you can point at | pseudocode, "imagine this" |
| a component with a minimal usage example | a whole rival framework |
| a measured number with the command that produced it | a benchmark you read somewhere |

## Adding a reference file

1. One topic per file, lower-case-hyphenated, placed in `references/`.
2. Start with a three-line summary, then the rules, then code, then "how to check it".
3. Link it from `SKILL.md`'s reference map **and** from the README if it is a headline capability.
4. Keep it under ~150 lines. If it grows, split it.

## Adding a component

1. Put runnable code in `engines/<engine>/`. Engine-neutral maths goes in `reusable-components/`.
2. It must compile with the versions in the README's compatibility matrix (or update the matrix).
3. Include one copy-pasteable usage snippet in `engines/<engine>/README.md`.
4. Do not introduce a dependency without a sentence saying why the dependency is unavoidable.

## Validation you must run before opening a PR

```bash
# code
npx tsc --noEmit            # inside the project or example you changed

# picture (from the encoded file, not stills)
python scripts/check_composition.py out/qa/*.jpg

# delivery
python scripts/qa_render.py out/final.mp4
```

State in the PR **what you tested and what you did not**. "Playback was not watched" is an acceptable,
honest line; claiming it without watching is not.

## Assets

- Every asset needs a licence compatible with redistribution, recorded in `assets/README.md`.
- Do not add third-party skills, fonts, music, voice-over or illustrations without written permission.
- Prefer original vector artwork; a rendered still of your own scene is fine.

## Security

Before committing:

- no API keys, tokens, cookies, passwords, private URLs or `.env` files;
- no absolute paths from your machine (`C:\Users\...`, `/home/...`) in code, docs or examples;
- no personal data in screenshots or sample files;
- scripts may call `ffmpeg`/`ffprobe` and write inside the working directory — nothing else.

## Commit style

`area: what changed — why it matters`

```
references: add caption/face collision rule — the v4 bug that cost a re-render
engines/remotion: parameterise TopBar brand — the demo shipped the reel's brand
```

## Licence

By contributing you agree your contribution is licensed under MIT (see `LICENSE`); third-party
material is tracked in `NOTICE.md` and `assets/README.md`.
