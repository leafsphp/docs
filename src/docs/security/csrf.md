# CSRF Protection

<!-- markdownlint-disable no-inline-html -->

<section class="not-prose my-10 overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
  <div class="grid gap-0 2xl:grid-cols-[1fr_0.9fr]">
    <div class="border-b border-neutral-200 p-6 sm:p-8 2xl:border-b-0 2xl:border-r dark:border-neutral-800">
      <p class="!m-0 !mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-neutral-500 dark:text-neutral-400">Form security</p>
      <h1 class="m-0 text-3xl font-semibold tracking-tight text-neutral-950 dark:text-neutral-50 sm:text-4xl">Protect state-changing requests with one module.</h1>
      <p class="!m-0 !mt-4 text-base leading-7 text-neutral-600 dark:text-neutral-400">Leaf CSRF generates, stores, renders, and verifies tokens so forms and frontend requests can stay protected without repetitive wiring.</p>
    </div>
    <div class="bg-neutral-50 p-6 dark:bg-neutral-900/60 sm:p-8">
      <div class="rounded-lg border border-neutral-200 bg-white p-4 font-mono text-sm text-neutral-700 dark:border-neutral-800 dark:bg-black dark:text-neutral-300">
        <div>app()-&gt;csrf();</div>
        <div class="mt-4 text-neutral-500">&lt;form method="POST"&gt;</div>
        <div class="pl-4 text-[var(--vp-c-brand-1)]">@csrf</div>
        <div class="text-neutral-500">&lt;/form&gt;</div>
      </div>
      <div class="mt-4 rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
        <p class="!m-0 text-sm font-semibold text-neutral-950 dark:text-neutral-50">Using Leaf MVC?</p>
        <p class="!m-0 !mt-1 text-sm leading-6 text-neutral-600 dark:text-neutral-400">MVC has a dedicated CSRF guide for app config, forms, and controllers.</p>
        <a class="mt-3 inline-flex text-sm font-semibold text-[var(--vp-c-brand-1)] no-underline" href="/docs/security/csrf/mvc">Open MVC CSRF -&gt;</a>
      </div>
    </div>
  </div>
</section>

A CSRF (Cross-Site Request Forgery) attack tricks a user into performing unwanted actions on your website without their knowledge. This can be done by sending a request to your website from another website the user is logged into.

::: details How does CSRF work?

If you're not familiar with CSRF attacks, this amazing explanation from the Laravel documentation will help you understand how they work.

> Imagine your application has a /user/email route that accepts a POST request to change the authenticated user's email address. Most likely, this route expects an email input field to contain the email address the user would like to begin using.
>
> Without CSRF protection, a malicious website could create an HTML form that points to your application's /user/email route and submits the malicious user's own email address:

```html
<form action="https://your-application.com/user/email" method="POST">
    <input type="email" value="malicious-email@example.com">
</form>
 
<script>
    document.forms[0].submit();
</script>
```

> If the malicious website automatically submits the form when the page is loaded, the malicious user only needs to lure an unsuspecting user of your application to visit their website and their email address will be changed in your application.
>
> To prevent this vulnerability, we need to inspect every incoming `POST`, `PUT`, `PATCH`, or `DELETE` request for a secret session value that the malicious application is unable to access.

:::

## Setting Up

You can install the CSRF module through the Leaf CLI or with composer.

::: code-group

```bash:no-line-numbers [Leaf CLI]
leaf install csrf
```

```bash:no-line-numbers [Composer]
composer require leafs/csrf
```

:::

## Preventing CSRF Requests

Once installed, you can enable CSRF protection in your app by passing CSRF config to your app instance. Since CSRF is a Leaf module, it comes with first-class support for Leaf apps.

```php
app()->csrf();

// ... your app
```

This will automatically generate a CSRF token using a default secret key and a random hash. The token is saved in a session, and if no session exists, the CSRF module will create a session for your app and save the token in that session. This token is then used to verify that all incoming requests are from your app.

If the CSRF token is missing or invalid, the CSRF module will throw an exception, which you can catch and handle as you see fit.

## Protecting your forms

To protect your forms from CSRF attacks, you can add the CSRF token to your forms. The CSRF module provides a beautiful `form()` method that generates a hidden input field with the CSRF token.

Note that the Blade `@csrf` directive is a no-op until this module is installed: templates can include it ahead of time and it starts rendering the token field once the module is in your app. To confirm protection is active, check your rendered form for the hidden token input.

::: code-group

```blade{2} [Leaf Blade]
<form action="/submit" method="POST">
    @csrf

    <!-- your form information -->
    <input type="text" name="name">
    <button type="submit">Submit</button>
</form>
```

```blade{2} [BareUI]
<form action="/submit" method="POST">
    <?php csrf()->form(); ?>

    <!-- your form information -->
    <input type="text" name="name">
    <button type="submit">Submit</button>
</form>
```

:::

Once this form is submitted, the CSRF module will verify the token and allow the request to go through if the token is valid. Note that you don't need to do anything else to verify the token; the CSRF module handles everything for you.

## X-CSRF-Token Header

In addition to forms, Leaf will also automatically check for the `X-CSRF-Token` header in your requests. If it finds the header, it will use the token in the header to verify the request. This is great for APIs or single-page applications that don't use PHP forms.

```javascript
fetch('/submit', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-CSRF-Token': 'YOUR_CSRF_TOKEN',
  },
  body: JSON.stringify({ name: 'John Doe' }),
});
```

This will send a POST request to `/submit` with the CSRF token in the `X-CSRF-Token` header. The CSRF module will automatically verify the token and allow the request to go through if the token is valid.

## Single-page applications

If you're building an SPA, you usually don't need to pass the token around manually. When CSRF protection is enabled, Leaf sets a JavaScript-readable `XSRF-TOKEN` cookie (with `SameSite=Lax`, and marked secure on https). Clients like Axios and Inertia read this cookie automatically and echo it back as an `X-XSRF-TOKEN` header on every request, which Leaf accepts during verification. In practice, that means an Axios-based frontend gets CSRF protection with zero extra setup.

If you'd rather not have the cookie set, you can turn it off:

```php
app()->csrf([
  'cookie' => false,
]);
```

## Requests from your own pages

Modern browsers add a `Sec-Fetch-Site` header to every request. It says where the request came from, and a script cannot set or change it. When it says `same-origin`, the request was made by one of your app's own pages, which is the one thing a CSRF token is there to prove. Leaf lets those requests through without checking a token.

Everything else is checked against the token as before:

- A request the browser marks as `cross-site`, `same-site` or `none`
- A request with no `Sec-Fetch-Site` header, which is what older browsers, plain HTTP pages and non-browser clients send

A sibling subdomain counts as `same-site`, so `blog.example.com` cannot post to `app.example.com` without a token.

This also saves a session. When a visitor with no session loads a page in a browser that sends the header, `csrf()->form()` prints an empty field and `csrf()->token()` returns `null`, because the form on that page will be let through without a token. A visitor who already has a session keeps getting their token.

Keep the token on every request if any of these is true for your app:

- A form on one of your origins posts to another, like `www.example.com` to `example.com`
- Other people can publish pages or scripts on the same origin as your app
- You want a token checked no matter what the browser says

```php
app()->csrf([
  'sameOrigin' => false,
]);
```

[Rotating tokens](#rotating-tokens) turn this off on their own, since a fresh token per request only means something if every request is checked against one.

::: info Needs Leaf CSRF 5.2
Earlier versions check the token on every request.
:::

## When the session starts

The token lives in the visitor's session, and Leaf waits to start that session until it is needed. A visitor who arrives with no session cookie, on a request that CSRF does not check (a `GET`, or a route in `except`), gets no session at first. The session starts and the `XSRF-TOKEN` cookie is set the first time your app asks for the token. `csrf()->form()`, `@csrf` in Blade, `csrf()->token()` and an Inertia page render all count. A request the browser marks as `same-origin` waits too, whatever its method, and a page that will not need a token [never starts one](#requests-from-your-own-pages).

This keeps crawlers and health checks from leaving a session file behind on every request.

If your frontend never loads a page that asks for the token, like an SPA hosted somewhere else, give it a route to call when it starts up:

```php
app()->get('/csrf-cookie', function () {
    csrf()->token();

    return response()->noContent();
});
```

To start the session on every request instead, turn waiting off:

```php
app()->csrf([
  'lazy' => false,
]);
```

Do the same if your pages `echo` output before they call `csrf()->form()`. PHP cannot start a session once output has begun.

## Rotating tokens

By default, Leaf generates one CSRF token per session and keeps it for the lifetime of that session. This plays nicely with multiple open tabs, since every tab shares the same valid token.

If you want stricter protection, you can make tokens single-use. With rotation on, every verified request throws away the used token and issues a fresh one:

```php
app()->csrf([
  'rotate' => true,
]);
```

The trade-off: if a user has a form open in one tab and submits something in another, the first tab's token becomes stale and its submission will fail. Rotation is stricter, but per-session tokens are friendlier for multi-tab apps.

Separately from rotation, you can issue a fresh token yourself with `regenerate()`. We recommend doing this when a user logs in, so the token from the anonymous session doesn't carry over:

```php
csrf()->regenerate(); // returns the new token
```

## Displaying the generated token

The CSRF module also provides a `token()` method that returns the CSRF token. You can use this method to display the token in your views or to send the token to your frontend.

::: warning Keep your token private
Be careful not to expose the token to the public, as it can be used to bypass CSRF protection.
:::

```php:no-line-numbers
$csrfToken = csrf()->token();
```

## Changing default Methods

By default, the CSRF module protects all `POST`, `PUT`, `PATCH`, and `DELETE` requests. If you want to exclude certain methods or add more methods to the list, you can pass an array of methods to the `csrf()` method.

```php
app()->csrf([
  'methods' => ['GET', 'POST'],
]);
```

This will tell the CSRF module to only protect `GET` and `POST` requests.

## Excluding Routes from CSRF Protection

There are many situations where you would want to exclude certain routes from CSRF protection. For example, you might want to exclude your homepage or a webhook route from CSRF protection since the third-party service sending requests to your webhook will have no way of knowing your CSRF token.

You can exclude routes from CSRF protection by passing an array of routes to the `csrf()` method.

```php
app()->csrf([
  'except' => ['/my-route', '/my-other-route'],
]);
```

Routes with parameters work too. An entry like `/webhooks/{service}` will match any request path in that shape, so `/webhooks/stripe` and `/webhooks/paystack` are both excluded.

```php
app()->csrf([
  'except' => ['/webhooks/{service}'],
]);
```

::: tip Test Mode
Leaf automatically disables CSRF protection in test mode. This is to make it easier to test your app without having to worry about CSRF tokens. If you want to test CSRF protection, you can disable test mode by setting the `APP_ENV` environment variable to `production`.
:::

## The Encryption Secret

Leaf pairs a secret key with a random hash to create a unique token for your app. Out of the box, Leaf derives this secret from your `APP_KEY`, so every app automatically gets its own secret without any setup. The derived value is mixed with a fixed context string, so it is never your raw app key.

If you want to use your own secret instead, you can set it in your environment file:

```txt:no-line-numbers
X_CSRF_SECRET=my-new-secret-key
```

Or pass it directly to the `csrf()` method:

```php
app()->csrf([
  'secret' => 'my-new-secret-key',
]);
```

A secret passed to `csrf()` in code always wins over the environment, and the environment wins over the derived default. If none of the three exist, Leaf throws an error at startup instead of running CSRF protection without a real secret, and the error tells you exactly how to fix it: generate an `APP_KEY` with `php leaf key:generate`, set `X_CSRF_SECRET`, or pass a `secret` to `csrf()`.

## Handling CSRF Failures

By default, Leaf will output a built-in error page when a CSRF token is invalid. You can customize the messages shown on this page by updating your `config` object.

```php
app()->csrf([
  'messages.tokenNotFound' => 'Token not found',
  'messages.tokenInvalid' => 'Invalid token.',
]);
```

This will update the messages shown when a token is not found or invalid. If you want to handle the error yourself, you can pass an error handler to the `csrf` method.

```php
app()->csrf([
  'onError' => function($error) {
    if ($error === "tokenNotFound") {
      // handle token not found error
    } else {
      // handle invalid token error
    }
  }
]);
```

You can use this to handle the error in any way you want, including redirecting the user to a custom error page or logging the error.

## I keep getting a `Token not found` error

If you keep getting a `Token not found` error or any error you set in `messages.tokenNotFound`, it means the CSRF token is not being received by the CSRF module. This can happen if you're using a form that doesn't have the CSRF token or if the CSRF token is being removed by a middleware or some other part of your app.

If you are submitting a form, make sure the form has the CSRF token. You can find an example [here](#protecting-your-forms).

If you are sending a request via JavaScript, make sure the `X-CSRF-Token` header is being sent with the request. You can find an example [here](#x-csrf-token-header).
