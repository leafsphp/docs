# Set up Leaf and create an app

These steps are for a coding agent. They take a machine from nothing to a running Leaf 5 app. Run them in order and stop at the first step that fails.

Leaf needs PHP 8.2 or newer and Composer. Use `my-app` as the project name unless the user gave you another one.

## 1. Check what is installed

```bash
php -v
composer --version
```

If PHP is 8.2 or newer and Composer is present, skip to step 3.

## 2. Install PHP and Composer

Installing system packages changes the user's machine. Tell the user what you are about to install and wait for a yes before you run it. Never run `sudo` without asking.

macOS, with Homebrew:

```bash
brew install php composer
```

Debian and Ubuntu:

```bash
sudo apt-get update
sudo apt-get install -y php-cli php-mbstring php-xml php-curl php-zip php-sqlite3 unzip
```

Then install Composer with the official installer at https://getcomposer.org/download/.

Windows, with Scoop:

```bash
scoop install php composer
```

If the machine has none of these package managers, stop and ask the user how they want PHP installed. Do not pipe an install script from the web into a shell on your own.

Run `php -v` again. Some distributions ship a PHP older than 8.2. If that is what you got, tell the user and stop.

## 3. Install the Leaf CLI

```bash
composer global require leafs/cli -W
```

Composer's global bin folder is often missing from PATH, so add it for this session before you call `leaf`:

```bash
export PATH="$PATH:$(composer global config bin-dir --absolute)"
leaf --version
```

Tell the user to add the same `export` line to their shell profile so `leaf` works in new terminals.

## 4. Create the app

Always pass a preset flag. Without one, `leaf create` opens a menu you cannot answer.

```bash
leaf create my-app --mvc
```

| The user wants | Flag |
| --- | --- |
| A full web app with pages, sign-in and a database | `--mvc` |
| A backend API with no pages | `--api` |
| A single file to prototype in | `--lite` |
| A command line tool | `--console` |

The command takes about a minute and can stay silent until it finishes. Wait for it instead of running it again.

Pick `--mvc` when the user has not said. Run the command without a terminal attached and it takes the defaults for every follow-up question: the application starter with sign-in, tests, and no Docker. Add `--docker` if the user asked for Docker.

## 5. Run it

```bash
cd my-app
leaf serve
```

The app is at `http://localhost:5500`. Use `leaf serve --port=8000` for another port. Start the server in the background so it does not block you, then request the page and check that it returns 200.

## 6. Before you write code

1. Read `AGENTS.md` in the project root. MVC and API apps ship one.
2. Read `.leaf/CONTEXT.md` if it exists.
3. Fetch the Leaf skill raw and follow it: https://leafphp.dev/ai/SKILL.md

Fetch these files with `curl` or another tool that returns them unchanged. Tools that summarize a page have invented Leaf functions that do not exist.

## 7. Report back

Tell the user:

- what you installed on their machine, if anything
- the folder the app is in
- the URL it runs on
- the command to start it again: `cd my-app && leaf serve`
