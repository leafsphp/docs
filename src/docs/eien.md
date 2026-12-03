<!-- markdownlint-disable no-inline-html -->

# Eien <StatusBadge label="Preview" tone="wip" title="Eien is in preview" description="Worker mode lives on the v5.x development branches of Leaf and its modules, and is not in a tagged release yet. The eien command is built from source for now." meta="Docs target: Leaf 5" href="#trying-it-today" link-text="How to try it" />

Eien is Leaf's runtime for apps that need more speed than a classic PHP setup gives them. It runs your app on [FrankenPHP](https://frankenphp.dev) in worker mode, where the app boots once and every request after that is served from memory.

You don't rewrite anything to use it. The same `index.php` that runs under PHP-FPM or `leaf serve` runs under Eien.

## How it works

On a classic setup PHP starts from nothing on every request. It loads Composer's autoloader, builds the Leaf instance, reads your config and registers every route, then throws all of that away once the response is sent.

Under Eien that work happens once per worker. Your `index.php` runs from the top as usual, and when it reaches `app()->run()` Leaf stays there and handles requests in a loop instead of answering one and exiting. Routes, middleware, config and loaded classes stay in memory between requests, while each request gets its own request and response objects.

```php
<?php

require __DIR__ . '/vendor/autoload.php';

app()->get('/', function () {
    return response()->json(['message' => 'Hello']);
});

app()->run();
```

This is a complete Eien app. Leaf MVC apps work the same way, since `Leaf\Core::runApplication()` ends in the same `run()` call.

## Trying it today

Worker mode needs the development versions of Leaf core and the HTTP module:

```bash:no-line-numbers
composer require leafs/leaf:v5.x-dev leafs/http:v5.x-dev
```

If your app uses Auth, Form, Lingo or Inertia, require their `v5.x-dev` versions too. Those are the versions that clear their per-request state in a worker (see [Leaf modules](#leaf-modules)).

### With FrankenPHP directly

[Install FrankenPHP](https://frankenphp.dev/docs/), then start it from your project root with your entry file as the worker script:

::: code-group

```bash:no-line-numbers [Leaf MVC]
frankenphp php-server --root public --worker public/index.php --listen :8000
```

```bash:no-line-numbers [Leaf]
frankenphp php-server --worker index.php --listen :8000
```

:::

If you prefer a `Caddyfile`, this is the equivalent for an MVC app:

```txt
{
	frankenphp {
		worker {
			file ./public/index.php
			num 8
		}
	}
}

:8000 {
	root * public
	php_server
}
```

`num` is how many copies of your app stay booted. Each one serves a single request at a time, so it is also the number of requests PHP can work on at once.

### With the eien command

The `eien` command wraps those steps. It downloads FrankenPHP for you, works out where your entry file is, writes the server config into a `.eien` folder in your project and starts the server.

It is built from source for now, which needs [Rust](https://rustup.rs):

```bash:no-line-numbers
git clone -b v5.x https://github.com/leafsphp/eien
cd eien/runner
cargo build --release
```

That leaves the binary at `target/release/eien`. Put it somewhere on your `PATH`, then fetch the runtime once:

```bash:no-line-numbers
eien install
```

From then on, run this inside any Leaf project:

```bash:no-line-numbers
eien serve --prod
```

| Command | What it does |
| :-- | :-- |
| `eien serve` | Serves the app in classic mode, so code edits show up on the next request |
| `eien serve --prod` | Serves the app in worker mode with file checks turned off |
| `eien info` | Shows what Eien detected and how it would serve the app, without starting anything |
| `eien install` | Downloads FrankenPHP into `~/.eien` |

`serve` and `info` accept `--port`, `--threads`, `--no-worker` and `--jit`. Run `eien help` for the full list.

## What to know about worker mode

Most Leaf apps run under Eien unchanged. What differs is that the process keeps running after the response is sent, and everything in this section follows from that.

### Code changes need a restart

A worker keeps your code in memory, so editing a file does nothing until the worker restarts. That is why `eien serve` without `--prod` stays in classic mode. Use worker mode for production and for checking performance.

### Statics and singletons outlive the request

Anything you store in a static property, a global, or an object you keep around is still there when the next request arrives, and that request may belong to a different visitor.

```php
class Cart
{
    protected static $items = [];

    public static function add($item)
    {
        static::$items[] = $item;
    }
}
```

On a classic setup `Cart::$items` starts empty on every request. In a worker it keeps growing, and one visitor's items show up for the next. Keep per-visitor data in the session, the database or the request instead.

Caching things that are the same for everybody is fine and is part of why worker mode is fast. A parsed config file or a compiled list of routes can safely live in a static.

### Ending a request early

`response()->exit()`, `response()->redirect()` and `app()->halt()` work as they always have. Under Eien they end the request and leave the worker running.

A raw `exit()` or `die()` in your own code still works, but PHP gives Leaf no way to catch it, so the worker shuts down and boots again. The response is correct and that one request pays the full boot cost. Prefer the response helpers.

### Sessions

Sessions are isolated between requests by FrankenPHP itself, so `session()` and `$_SESSION` behave the way you expect.

One thing to plan for is cost. PHP's default session handler writes a file per session, and in our tests an app that started a session on every request from a client without cookies was limited by those file writes in both classic and worker mode.

## Leaf modules

Several Leaf modules remember things about the current request on objects that now live across requests. On the `v5.x` branches these clear that state before every request:

| Module | What is reset between requests |
| :-- | :-- |
| Auth | The resolved user, auth errors and the in-memory role cache |
| Form | Validation errors |
| Lingo | A locale forced with `overrideCurrentLocale()` |
| Inertia | Props shared during a request and the history flags. Props shared while booting are kept. |
| CSRF | Each request starts its own session and token |
| Error pages | Breadcrumbs and request details on crash reports |

The database, queue, cache, Redis, mail, file system and Vite modules have not been reviewed for worker mode yet. They may be fine, but test the paths you rely on before putting them behind Eien in production.

## For module authors

If your package keeps anything about the current request on a long-lived object or a static, register a reset with `App::onWorkerRequest()`. Leaf runs it before every request a worker serves, and never calls it on a classic setup.

```php
if (\defined('LEAF_WORKER') && \LEAF_WORKER && \method_exists('Leaf\App', 'onWorkerRequest')) {
    \Leaf\App::onWorkerRequest(function () {
        \Leaf\Config::get('cart')->resetRequestState();
    });
}
```

The `method_exists` check keeps your package working on versions of Leaf that predate worker mode. `LEAF_WORKER` is `true` when the current process was started as a worker.

## Performance

These are our own measurements, and yours will differ with hardware and with what your routes do.

On a 15-core Mac, a fresh Leaf MVC app served through FrankenPHP:

| Route | Classic mode | Worker mode |
| :-- | :-- | :-- |
| JSON response | 10,681 req/s | 54,671 req/s |
| Route with a parameter | 10,698 req/s | 54,968 req/s |
| Blade view | 9,013 req/s | 26,449 req/s |

The slowest 1% of JSON requests took about 17.6 ms in classic mode and 1.5 ms in worker mode. Each figure is the median of three runs with 32 connections, and the routes did not touch a database.

In an earlier test on a 6 vCPU Linux VM, using a hand-written worker script, a bare Leaf app with three routes went from about 40,000 to about 75,000 requests per second, between 1.7 and 1.9 times faster. The gain is larger for MVC apps because they do more work while booting, and that is the work a worker skips.

Routes that spend most of their time in the database will see a smaller difference, since worker mode removes boot time and leaves query time as it is.

## What Eien does not do yet

- **WebSockets.** `app()->ws()` was removed in Leaf 5 and Eien does not replace it yet.
- **Worker mode while developing.** Eien does not watch your files yet, so development uses classic mode.
- **Swoole and ReactPHP.** An earlier version of this page described a rebuild around those runtimes. Eien runs on FrankenPHP instead, and the Swoole-based version of Eien is no longer maintained.

If you run Eien on a real app, tell us how it goes on [GitHub](https://github.com/leafsphp/leaf/discussions) or [Discord](https://discord.gg/Pkrm9NJPE3).
