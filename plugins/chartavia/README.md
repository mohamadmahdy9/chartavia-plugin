# Chartavia (Via Script): plugin for Claude and Codex

Teaches your AI assistant **Via** (ڤيا), Chartavia's language for chart indicators, trading
experts, alerts and drawing tools. Ask in plain words (English or Arabic) and it writes the
script in Via, checks it with the same compiler the site uses, test-runs it, and hands you
the whole script to paste. It can also explain or fix your own scripts and turn a Pine Script
idea into Via.

## Install

**Claude Code** (terminal, desktop app or IDE):

```
/plugin marketplace add mohamadmahdy9/chartavia-plugin
/plugin install chartavia@chartavia
```

**Claude app or claude.ai** (no terminal): download
[`chartavia-via-skill.zip`](https://github.com/mohamadmahdy9/chartavia-plugin/raw/main/dist/chartavia-via-skill.zip),
then open **Settings → Capabilities → Skills → Upload skill** and pick the file.

**OpenAI Codex** (CLI):

```
codex plugin marketplace add mohamadmahdy9/chartavia-plugin
codex plugin add chartavia@chartavia
```

Then restart Codex. In the Codex app, open **Plugins**, find **Chartavia (Via Script)** under the
Chartavia marketplace and press +. Skill only, without the plugin: in Codex type
`$skill-installer install https://github.com/mohamadmahdy9/chartavia-plugin/tree/main/plugins/chartavia/skills/via`.

In Claude Code the plugin also adds the official Chartavia connector (https://chartavia.com/mcp). Type `/mcp`, choose
**chartavia** and sign in once to ask about the market, your alerts, watchlists and screens. It gives readings, never
prices, and never trades. For other apps, see https://chartavia.com/connect-agent.

## Use it

Just ask, for example:

- "Write a Chartavia indicator that colours bars when RSI is above 70."
- «اكتب لي خبيرًا يشتري عندما يغلق السعر فوق متوسط 50 مع وقف خسارة 2%»
- "Why does my .via script say unknown name?"

Paste the result into the editor at https://chartavia.com/chart/script and press Run.

## What's inside

- `skills/via/SKILL.md`: how to write Via, the rules that trip people up, and the workflow.
- `skills/via/reference/`: the full language spec, every built-in function, common mistakes,
  Pine Script to Via (generated).
- `skills/via/examples/`: working scripts, each checked against the real engine (generated).
- `skills/via/scripts/check.cjs`: the Via compiler and runtime as a command-line checker
  (`node check.cjs my.via --run`). Needs Node 18 or newer.
- `.claude-plugin/plugin.json` (Claude) and `plugin.json` (Codex and other agents) describe the plugin.

The language itself lives in the Chartavia app repository; this plugin is generated from it.
