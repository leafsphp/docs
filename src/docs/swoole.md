<!-- markdownlint-disable no-inline-html -->

# Async PHP with Leaf

PHP normally handles one request at a time and starts fresh on every one. Long-running runtimes change that: your app boots once, stays in memory, and serves many requests from the same process.

::: tip Eien now runs on FrankenPHP

[Eien](/docs/eien), Leaf's runtime, has been rebuilt on [FrankenPHP](https://frankenphp.dev) worker mode and is in preview. It keeps your app in memory between requests without any changes to your code.

The Swoole-based version of Eien is no longer maintained, and the plan described here earlier, one contract across Swoole and ReactPHP, has been dropped. The rest of this page covers running Leaf inside those runtimes by hand.

:::

## What changed in Leaf 5

Earlier versions of Leaf shipped a built-in integration with Eien: the core auto-detected it and exposed WebSocket routes through `app()->ws()`.

Leaf 5 removes that coupling. `app()->ws()` and the automatic Eien detection are no longer part of the core. Swoole and ReactPHP setups now live outside the core, which keeps the framework lean for the majority of apps that run behind PHP-FPM.

If you're upgrading an app that used `app()->ws()`, see the [upgrade guide](/docs/upgrade-guide). For now, those routes need to move to a dedicated WebSocket setup.

## Running Leaf in a long-running process

You can still run Leaf inside Swoole, ReactPHP, or any long-running worker by booting the app yourself. Two things matter:

- **Reset router state between requests.** Leaf 5 adds `Leaf\Router::reset()`, which clears all registered routes as well as groups and hooks. Call it between requests so state from one request never leaks into the next.
- **Use Leaf's request/response objects.** Raw `header()` calls and `echo` bypass the worker's response lifecycle. Everything should flow through `request()` and `response()`.

Anything stored in a static property or a singleton also survives between requests, so be deliberate about what you cache and what you rebuild.

## WebSockets

`app()->ws()` was removed in Leaf 5 and has no replacement yet, in Eien or in the core. Until it does, WebSocket routes need a dedicated setup outside your Leaf app.

If you're running Leaf on an async runtime today, tell us about your setup on [GitHub](https://github.com/leafsphp/leaf/discussions) or [Discord](https://discord.gg/Pkrm9NJPE3).
