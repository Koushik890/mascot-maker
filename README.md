# mascot-maker

A [Claude Code](https://claude.com/claude-code) skill that makes an original app or brand mascot, from the brief to a living character in the app. The character is drawn in code with Skia, so it is the same drawing everywhere.

Form and style come from the brand. Objects and costumes come from the app's events.

## Install

Clone into your personal skills folder, so it works in every project:

```bash
git clone https://github.com/Koushik890/mascot-maker.git ~/.claude/skills/mascot-maker
```

Then type `/mascot-maker`, or ask Claude for a mascot.

## Inside

| Path | What |
|---|---|
| `SKILL.md` | The stages and the rules |
| `references/` | Design, forms, drawing, acting, props, getting it into the app |
| `assets/kit/` | Working code: rig, painter, moods, checks, live page, React Native component |
| `evals/evals.json` | Test prompts |

## Try the kit

Needs Node 22 or newer.

```bash
cd assets/kit
npm install
node check.mjs
node sheet.mjs out.png
```

## License

MIT, see [LICENSE](LICENSE).
