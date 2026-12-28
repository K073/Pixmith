# Pixmith (K073 fork)

A local MCP server that lets Claude generate and edit images with `gpt-image-2` by driving the
OpenAI Codex CLI, so the work runs on your **ChatGPT subscription** instead of a paid API key.

```
Claude (Desktop / Code)  →  Pixmith (this MCP server)  →  codex exec  →  ChatGPT plan
```

This is a fork of [glassd/Pixmith](https://github.com/glassd/Pixmith) (MIT). The server itself is
unchanged; the fork removes the packaging extras and adds a one-command setup. See
[What changed](#what-changed-in-this-fork).

## Requirements

- Node.js 18 or newer
- The Codex CLI, signed in with a ChatGPT plan that includes Codex image generation:

  ```bash
  npm install -g @openai/codex
  codex login
  ```

## Install

```bash
git clone https://github.com/K073/Pixmith.git
cd Pixmith
npm install
npm run setup
```

`npm run setup` finds Codex, checks that it runs and is signed in, shows the entry it is about to
write, and asks before adding it to Claude Desktop's config (a backup of the old config is kept).
Quit Claude Desktop completely and open it again afterwards.

### Telling it where Codex is

Setup looks, in order, at `--codex`, the `CODEX_BIN` variable, your shell's `PATH`, and the usual
install locations (the Codex app, Homebrew, `~/.local/bin`, and npm under nvm, fnm or Volta). If
none of them has it, it asks for the path. To name it yourself:

```bash
npm run setup -- --codex "$(which codex)"
```

| Option            | Meaning                                                        |
| ----------------- | -------------------------------------------------------------- |
| `--codex <path>`  | The Codex binary                                               |
| `--output <dir>`  | Where images are saved. Default: `~/Pictures/Pixmith`          |
| `--client <name>` | `desktop` (default), `code` (Claude Code), `both`, or `print`  |
| `--name <name>`   | The server's name in the client. Default: `pixmith`            |
| `--yes`           | Do not ask before writing                                      |
| `--dry-run`       | Show what would be written and change nothing                  |

Why a setup step at all: an app started from the Dock does not get your shell's `PATH`, and a
Codex installed with npm is a Node script. So the entry it writes uses absolute paths for Node and
for Codex, and passes a `PATH` that contains both. Run setup again after you move Codex or switch
Node versions.

### By hand

`npm run setup -- --client print` prints the entry without writing anything. It looks like this:

```json
{
  "mcpServers": {
    "pixmith": {
      "command": "/absolute/path/to/node",
      "args": ["/absolute/path/to/Pixmith/src/index.js"],
      "env": {
        "CODEX_BIN": "/absolute/path/to/codex",
        "PATH": "/folder/of/codex:/folder/of/node:/usr/bin:/bin",
        "PIXMITH_OUTPUT_DIR": "/Users/you/Pictures/Pixmith",
        "PIXMITH_ALLOWED_DIRS": "/Users/you/Pictures/Pixmith"
      }
    }
  }
}
```

## Use

Ask Claude to "check pixmith status" first: it reports whether Codex was found, the sign-in, plan
usage and the image folder, without making an image. Then ask for an image.

| Tool               | What it does                                                             |
| ------------------ | ------------------------------------------------------------------------ |
| `generate_image`   | Image from a prompt; optional reference images, transparency, variants   |
| `edit_image`       | Edit an existing image with an instruction; the source is not modified   |
| `get_image_result` | Collect a generation that took longer than one call                      |
| `cancel_image`     | Stop a queued or running generation                                      |
| `list_images`      | Earlier images, newest first                                             |
| `pixmith_status`   | Check Codex, the sign-in, plan usage and the image folder                |

A direct test without Claude: `npm run smoke -- "a red circle on a white background"`.

## Things to know

- **Plan limits.** Each image is a Codex agent turn and counts toward your ChatGPT plan's Codex
  usage. Pixmith refuses to run on paid credits unless told to (`PIXMITH_USE_CREDITS`).
- **Sandbox.** Codex runs in its `read-only` sandbox: the agent can read files but cannot change
  any, and Pixmith copies the finished image out itself (`PIXMITH_SANDBOX` changes this). Setup
  restricts where images may be saved to the image folder (`PIXMITH_ALLOWED_DIRS`); add folders
  there, separated by `:`.
- **Privacy.** Prompts and reference images go to OpenAI through Codex. Pixmith makes no network
  calls of its own and does not read Codex's credentials (it only checks that the file exists).
  Prompts are also kept locally, in `history.jsonl` in Pixmith's state folder and in a `.json` file
  beside each image (`PIXMITH_METADATA=false` turns the latter off).
- **All settings** are environment variables, documented in [`.env.example`](.env.example).

## What changed in this fork

- Added `npm run setup` (`scripts/setup.js`) and its tests.
- Codex is also auto-detected under nvm, fnm, Volta and `~/.npm-global`.
- Codex runs in a read-only sandbox by default instead of `workspace-write`.
- Removed the Claude Desktop bundle (`manifest.json`, bundle scripts), the Claude Code plugin and
  its skills, the release workflow and the artwork.

## Development

```bash
npm test
npm run lint
npm run format:check
```

## License

MIT. Original work © Dave Glass (glassd); see [LICENSE](LICENSE).
