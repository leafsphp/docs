# Leaf 5: Advanced Features Reference

## Application Cache

```bash
leaf install cache
```

File-based caching. No configuration needed.

```php
// Cache with auto-fetch (most common pattern)
$data = cache('queries.complexQuery', 60 * 60, function () {
    return db()->select('complex_table')->where('col', 'val')->get();
});

// Cache permanently (no duration)
cache('settings.siteConfig', function () {
    return db()->select('settings')->get();
});

// Retrieve only (returns null if not cached)
$data = cache('queries.complexQuery');

// Overwrite existing cache
cache()->put('queries.complexQuery', $newData, 60 * 60);

// Delete
cache()->forget('queries.complexQuery');
cache()->flush();  // clear all — use with caution
```

---

## File Storage

```bash
leaf install fs
```

### File Paths

```php
$path = path('path/to/file.txt');
$path->dirname();    // path/to
$path->basename();   // file.txt
$path->extname();    // txt

path('path')->join('to', 'file.txt');                       // path/to/file.txt
path('path/to/parent/..//file.txt')->normalize();           // path/to/file.txt
```

### Files

```php
// Create
storage()->createFile('path/to/file.txt');
storage()->createFile('path/to/file.txt', 'Hello, world!');
storage()->createFile('path/to/file.txt', function () { return 'Hello!'; });
storage()->createFile('path/to/file.txt', 'content', ['overwrite' => true]);

// Read
$content = storage()->read('path/to/file.txt');

// Update
storage()->writeFile('path/to/file.txt', 'New content');
storage()->writeFile('path/to/file.txt', function ($current) {
    return $current . ' appended';
});

// File info
$info         = storage()->fileInfo('path/to/file.txt');
$size         = storage()->size('path/to/file.txt');         // bytes
$type         = storage()->type('path/to/file.txt');
$lastModified = storage()->lastModified('path/to/file.txt');
$ext          = storage()->extension('path/to/file.txt');    // txt
$base         = storage()->basename('path/to/file.txt');     // file.txt
$dir          = storage()->dirname('path/to/file.txt');      // path/to

// Exists / type checks
storage()->exists('path/to/file.txt');
storage()->isFile('path/to/file.txt');
storage()->isFolder('path/to/folder');

// Operations
storage()->rename('path/to/old.txt', 'path/to/new.txt');
storage()->copy('path/to/file.txt', 'path/to/copy.txt');
storage()->move('path/to/file.txt', 'path/to/new-location.txt');
storage()->delete('path/to/file.txt');
storage()->chmod('path/to/file.txt', 0777);
storage()->link('path/to/file.txt', 'path/to/symlink.txt');  // symlink

// Error handling (all operations return bool)
if (!$result) { $errors = storage()->errors(); }
```

### Folders

```php
storage()->createFolder('path/to/folder');
storage()->createFolder('path/to/folder', ['recursive' => true, 'rename' => true]);
storage()->isEmpty('path/to/folder');
storage()->list('path/to/folder');
storage()->list('path/to/folder', '*.php');
storage()->list('path/to/folder', function ($file) {
    return storage()->isFile($file) && storage()->extension($file) === 'php';
});
storage()->rename('path/to/folder', 'path/to/new-folder');
storage()->copy('path/to/folder', 'path/to/new-folder');
storage()->move('path/to/folder', 'path/to/new-location');
storage()->delete('path/to/folder');
```

### File Uploads (via request)

```php
$uploaded = request()->upload('fileInput', './uploads');

if ($uploaded) {
    echo $uploaded['name'];      // file name
    echo $uploaded['path'];      // file path
    echo $uploaded['size'];      // file size
    echo $uploaded['type'];      // file type
    echo $uploaded['extension']; // file extension
    echo $uploaded['url'];       // full URL (if APP_URL is set)
} else {
    $errors = request()->errors();
}

// With options
$uploaded = request()->upload('fileInput', './uploads', [
    'maxSize'           => 1024 * 1024,    // 1MB
    'allowedTypes'      => ['image'],       // image, video, audio, text, presentation, compressed, spreadsheet, application
    'allowedExtensions' => ['jpg', 'png'],
    'validate'          => true,
    'overwrite'         => false,
    'rename'            => true,
    'recursive'         => false,
    'mode'              => 0777,
]);

// Multiple files (<input type="file" name="files[]" multiple>)
$uploaded = request()->upload('files', './uploads');
// $uploaded is an array of file info arrays
```

### Cloud / S3 Storage

```bash
leaf install s3
```

```env
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_DEFAULT_REGION=weur
AWS_BUCKET=bucket-name
AWS_URL=https://cdn.example.com
AWS_ENDPOINT=https://something.r2.cloudflarestorage.com
```

```php
// Use withBucket() in place of a local path
$url = request()->upload('file', 'local/path', withBucket('path/in/bucket'))['url'] ?? null;

storage()->createFile(
    withBucket("imports/$id/video.mp4"),
    $videoContent,
    ['rename' => true, 'recursive' => true]
);
```

---

## Queues & Background Jobs (MVC Only)

```bash
leaf install queue
```

Default backend: database (`leaf_php_jobs` table). Worker starts automatically with `leaf serve`.

### Creating a Job

```bash
leaf g:job SendEmail   # → app/jobs/SendEmailJob.php
```

```php
namespace App\Jobs;
use Leaf\Job;

class SendEmailJob extends Job
{
    protected $delay             = 10;  // seconds before processing
    protected $tries             = 3;   // max attempts (default 3)
    protected $delayBeforeRetry  = 5;   // seconds before retry
    protected $timeout           = 60;  // seconds before kill
    protected $connection        = 'myOtherConnection'; // specific DB connection

    public function handle($userId)
    {
        UserMailer::welcome($userId)->send();
    }
}
```

### Dispatching

```php
dispatch(SendEmailJob::class);                        // no data
dispatch(SendEmailJob::with($userId));                // with data
dispatch([                                            // multiple jobs
    SendEmailJob::with($userId),
    SendReminderJob::with($userId),
]);
```

> Jobs are stateless, no access to request, session, or auth. Pass all needed data via `with()`.

### Scheduled Jobs

```php
public function schedule()
{
    return $this->every('week')->on('tuesday')->at('8:00');
    // or:
    return $this->cron('0 8 * * 2');
}
```

Leaf auto-detects `schedule()` and runs it. Worker must be running.

### Worker

```bash
leaf queue:work       # start manually
php leaf queue:work & # background (production — use Supervisor instead, see app-config.md)
```

### Redis Queue

```env
QUEUE_CONNECTION=redis
```

```bash
leaf config:publish queue   # → config/queue.php
```

---

## Billing (MVC Only)

```bash
leaf install stripe    # or:
leaf install paystack
```

```env
BILLING_PROVIDER=stripe
STRIPE_API_KEY=sk_test_XXXX
STRIPE_PUBLISHABLE_KEY=pk_test_XXXX
STRIPE_WEBHOOK_SECRET=whsec_XXXX
```

### One-Time Payment

```php
$session = billing()->charge([
    'currency'    => 'USD',
    'description' => 'Cart purchase',
    'metadata'    => ['cart_id' => $cartId],
]);

response()->redirect($session->url());
```

### Payment Callback

```php
$event = billing()->callback();

if ($event->isSuccessful()) {
    // success
} else {
    $session  = $event->session();
    $metadata = $event->metadata();
}
```

### Subscriptions

```bash
leaf scaffold:subscriptions   # generates controllers, routes, views, config
leaf config:billing           # publishes plans to Stripe
```

```php
// config/billing.php — tiers
'tiers' => [
    [
        'name'          => 'Starter',
        'description'   => 'For individuals',
        'trialDays'     => 5,
        'price.monthly' => 100,
        'price.yearly'  => 1000,
        'discount'      => 25,
        'features'      => [/* ... */],
    ],
]
```

Display pricing component (Blade):
```blade
@component('components.billing.pricing')
```

Check billing status:
```blade
@if (auth()->user()->hasActiveSubscription())
@if (auth()->user()->subscription() === 'Starter')
@if (auth()->user()->isOnTrial())
```

### Webhooks

```php
$event = billing()->webhook();

$event->type();
$event->is('invoice.payment_succeeded');
$event->tier();
$event->subscription();
$event->user();
$event->previousSubscriptionTier();
$event->activateSubscription();
$event->cancelSubscription();
$event->data();
$event->metadata();
```

### Billing Middleware

```php
app()->get('/pro', ['middleware' => 'billing.subscribed', function () { /* ... */ }]);
app()->get('/upgrade', ['middleware' => 'billing.not-subscribed:Starter', 'SubscriptionController@subscribe']);

// billing.subscribed, billing.subscribed:plan, billing.not-subscribed, billing.not-subscribed:plan
// Customize failure behavior:
billing()->middleware('billing.subscribed', fn () => response()->redirect('/upgrade'));
```

### Raw Provider Access

```php
$stripeSession = billing()->provider()->checkout->sessions->create([/* ... */]);
```

---

## Shoply / Ecommerce (MVC Only)

Shoply (`leafs/shop`) adds products, orders, customers and payments to a Leaf MVC app, with a built-in admin. The developer builds the storefront pages; Shoply runs everything behind them.

```bash
leaf install shop        # or: composer require leafs/shop
php leaf shop:migrate    # creates the shop_ tables; run again after every package update
```

**Do not add routes, views or migrations for Shoply.** Leaf MVC mounts it automatically:

| Part | Path | Notes |
|---|---|---|
| Admin | `/shop` | Pre-built, no frontend build step |
| Storefront API | `/shop/storefront` | Public, called from the app's own pages |
| Admin API | `/shop/api` | Used by the admin, behind the same guard |
| Hosted pages | `/shop/pay/{token}`, `/shop/invoice/{token}`, `/shop/receipt/{token}`, `/shop/track/{token}` | Public pages for payment links, invoices, receipts and delivery tracking |

An app on an older `0.x` needs `composer require leafs/shop:^0.5` to update (Composer treats each `0.x` as breaking), then `php leaf shop:migrate`.

### Config (all optional)

```php
// config/shop.php
return [
    'path'     => '/shop',        // every URL above moves with this
    'name'     => 'Makola Goods', // defaults to APP_NAME
    'currency' => 'GHS',          // defaults to USD
    'login'    => '/auth/login',  // where signed-out visitors are sent
    'guard'    => fn () => auth()->user()?->is_admin === true,
    'user'     => fn () => auth()->id(), // optional: who is signed in, only for apps not on Leaf Auth
    'payments' => ['provider' => 'paystack'], // defaults to the billing default
    'uploads'  => ['directory' => '/path/to/photos', 'url' => 'https://cdn.app.com/shop'],
    'notifications' => ['admin' => 'orders@store.com'], // see Emails
    'webhooks' => [['url' => 'https://example.com/hook', 'secret' => _env('SHOPLY_WEBHOOK_SECRET')]], // see Outgoing webhooks
    'invoice_prefix' => 'INV-',
];
```

**Always add a `guard`.** Without one the admin is locked for everyone (the page says so and the admin API returns `403`). The only exception is debug mode (`APP_DEBUG` on), where it opens for local setup and shows a warning. A visitor the guard turns away is redirected to `login`, and the admin API returns `401`. The storefront API is always public.

### Storefront API

```js
// list active products (newest first, with categories); ?category=Bags filters by category title
const products = await fetch('/shop/storefront/products').then((r) => r.json());

// one product (404 if archived or missing)
const product = await fetch('/shop/storefront/products/3').then((r) => r.json());
```

Product fields: `id`, `name`, `sku`, `barcode`, `description`, `price`, `images` (array of URLs), `track_stock`, `stock`, `categories`.

```js
// checkout: places the order and opens a payment page (needs Leaf Billing)
const response = await fetch('/shop/storefront/checkout', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    customer: { name: 'Ama Mensah', email: 'ama@example.com' }, // name + email or phone required
    items: [{ product_id: 3, quantity: 1 }],
    address: '12 Oxford Street, Osu',       // optional
    notes: 'Leave at the gate',             // optional
    return_url: 'https://app.com/thanks',   // optional
  }),
});

const { order, token, url } = await response.json(); // 201
window.location.href = url;
```

- Send only `product_id` and `quantity`. **Never send prices**: Shoply reads them from the database.
- If the app has CSRF protection on, storefront `POST`s need the token in an `X-CSRF-TOKEN` header (`csrf()->token()` in Blade, or the `XSRF-TOKEN` cookie), or they return `400`. The webhook route is exempt automatically.
- `422` = order refused, see `errors` (`customer`, `contact`, `items`). `502` = provider could not start the payment (order cancelled, stock restored). `503` = billing not installed.
- After payment the customer lands on `return_url` with `?order=&token=&status=` (`paid` or `failed`).
- `GET /shop/storefront/orders/{id}?token=...` returns the order for that page. No token, no order (404).
- `POST /shop/storefront/orders` takes the same body without `return_url` and places a pending order with no payment page (pay on delivery).

### Payments

```bash
leaf install billing stripe   # or: leaf install billing paystack
```

Provider keys go in `.env` as described under Billing. Point the provider's webhook at `/shop/storefront/webhook` so orders are marked paid even if the customer closes the tab.

### Built into the admin (0.2+)

These are finished screens. **Do not rebuild them**; point the store owner at the admin.

- **Point of sale**: scan a barcode or type a SKU, then pick cash, card terminal or transfer. Sales are orders with `source = pos` under one "Walk-in customer". From code: `GET /shop/api/pos/lookup?code=`, `POST /shop/api/pos/sale` with `items`, then `POST /shop/api/orders/{id}/paid` with `method` (`cash`, `terminal`, `transfer`, `other`).
- **SKUs and barcodes**: optional, unique `sku` and `barcode` on each product.
- **Payment links**: a hosted page at `/shop/pay/{token}` for a fixed amount or a product. Paying creates an order with `source = payment_link`. Needs Leaf Billing. Admin API: `GET/POST /shop/api/payment-links`.
- **Invoices**: for an order or ad hoc, numbered `INV-0001`, hosted and printable at `/shop/invoice/{token}`. Admin API: `POST /shop/api/invoices` with `order_id`, or with `customer_name` and `items` (`name`, `quantity`, `amount`); `POST /shop/api/invoices/{id}/paid`.
- **Shopify import**: Products, then Import from Shopify, takes a Shopify products CSV. It updates products that match by SKU (or by name when there is no SKU), including their stock. From code: `POST /shop/api/import/shopify` with a `file` upload and `dry_run=1` to preview.

### Staff, roles and stock history (0.3+)

Also finished screens. **Do not build a roles system, a permissions table or a stock log for the shop**; Shoply has them.

- **Staff and roles**: Settings, then Users and permissions, in the admin. The `guard` lets people in, the role decides what they can do. Roles are sets of these permissions: `products.read`, `products.write`, `inventory.adjust`, `orders.read`, `orders.write`, `pos.sell`, `refunds`, `finance.read`, `settings`, `staff.manage`, `webhooks`. Default roles: owner, manager, cashier, inventory, finance. Staff are matched on `user_id` from `auth()->id()`, or from a `user` callable in `config/shop.php` that returns an id (or `['id', 'name', 'email']`). With no staff yet, everyone the guard lets in is an owner. Every admin route returns `403` when the role does not allow it. If staff other than admins need the admin, **widen the `guard`** so they get in. Check from code with `\Leaf\Shop\Permissions::can('refunds')`. Admin API: `GET/POST /shop/api/staff`, `POST/DELETE /shop/api/staff/{id}`, same shape for `/shop/api/roles`.
- **Inventory history**: every stock change on a tracked product is a ledger row. `stock` is what is available to sell, `committed` is held by open orders, on hand is both together. **Never assign `$product->stock` directly.** Use the service:

```php
use Leaf\Shop\Services\Inventory;

$change = ['available' => 10];
$details = ['note' => 'Supplier delivery'];

Inventory::record($product, 'manual_restock', $change, $details); // activities: manual_restock, manual_correction
Inventory::set($product, 5);                                       // move to an exact available quantity
```

  Admin API: `GET /shop/api/inventory` (`product_id`, `activity`, `user`, `from`, `to`, `page`), `GET/POST /shop/api/products/{id}/inventory` (`quantity`, `reason`; needs `inventory.adjust`).

### Counter selling, delivery, texts, timeline and printing (0.4+)

Also finished. **Do not build a receipt page, a packing slip, a delivery fee table, a tracking page, an order activity log, order notes for staff, a wholesale price table or an SMS notifier for the shop**; Shoply has them. The admin follows Shopify's layout and wording (payment status and fulfillment status on each order).

- **Till**: name search as well as scan, cash given and change (`tendered`), an optional `customer` on a sale, a receipt at `/shop/receipt/{token}` (add `?print=1`). From code: `GET /shop/api/pos/search?q=`, and `POST /shop/api/orders/{id}/paid` takes `method` and an optional `tendered`. A counter sale becomes `completed` as soon as it is paid.
- **Barcode labels**: Code 128 labels at `/shop/labels?ids=1,2&copies=2` (needs `products.read`). The code is the product's `barcode`, or its `sku` when it has none.
- **Quantity prices**: `price_tiers` on a product, such as `[{ "min": 6, "price": 42 }]`. The server applies them to every order, and the storefront API returns them. From code: `$product->priceFor(12)`. **Never work out a wholesale price in the storefront and send it**; send `product_id` and `quantity` only.
- **Delivery**: zones and fees under Settings, Shipping and delivery. `GET /shop/storefront/delivery` returns `{ zones }`. Checkout and orders accept `delivery: { method: 'delivery' | 'pickup', zone_id, address }`. The fee always comes from the zone. Once active zones exist, a delivery must name one.
- **Delivery updates**: `POST /shop/api/orders/{id}/shipping` with `status` (`preparing`, `ready_for_pickup`, `out_for_delivery`, `delivered`, `failed`), `message`, `courier_name`, `courier_phone`, `carrier`, `tracking_id`, `estimated_delivery_date`. Fires `order.shipped`, or `order.delivered` when the status is `delivered`. A paid order that is delivered becomes `completed`. The customer follows it at `/shop/track/{token}`.
- **Order timeline and staff comments**: `GET /shop/api/orders/{id}` returns `timeline`, newest first (`type`, `at`, `title`, `lines`, `actor`). `POST /shop/api/orders/{id}/comments` with `body` adds a staff comment. Events carry the staff member's name, from their staff record or from `name` in the array the `user` callable returns.
- **Printing**: `/shop/orders/print?ids=4,7` is a staff-only sheet for the packing team (no `ids` prints every open order; `&print=1` opens the print dialog). Invoices also take `?print=1`.
- **Writing to a customer**: `POST /shop/api/customers/{id}/message` with `channel` (`email` or `sms`), `body` and a `subject` for email. `GET /shop/api/messages` with `customer_id` or `order_id` lists what was sent.

### Standalone mode (0.5+)

For a store whose storefront is a separate site (a React app on another domain), or a shop that only sells in person. **Do not build a login system, a staff password table or CORS middleware for the shop**; standalone mode has them.

```php
// config/shop.php
return [
    'standalone' => true,                  // Shoply mounts at "/" and signs its own staff in at /login
    'cors' => ['https://mystore.com'],     // origins that may call /storefront (['*'] for any); the admin API is never opened
    'store_url' => 'https://mystore.com',  // where "View store" in the admin goes
];
```

- With `standalone` on, **do not set `guard` or `user`**: staff sign in with an email and password kept in `shop_staff`.
- The admin is at `/`, the admin API at `/api`, the storefront API at `/storefront`. The Leaf welcome route at `/` is overridden automatically; do not delete or edit routes for it.
- Create the first owner with `php leaf shop:owner you@example.com` (asks for a password; run again to reset one). A browser setup page at `/setup` exists in debug mode only.
- More staff are added in the admin (Settings, Users and permissions) or with `POST /api/staff` (`name`, `email`, `role_id`, `password`).
- A storefront on another origin calls the full address, such as `https://shop.mystore.com/storefront/products`.

### SMS (0.4+)

Shoply texts the customer on `order.paid`, `order.shipped`, `order.delivered` and `order.cancelled` once a `driver` is set. It has no provider built in: the driver is one function that sends one text. **Do not write event listeners that send these same texts.**

```php
// config/shop.php
return [
    'sms' => [
        'from' => 'MyStore',
        'admin' => '+233200000000',         // also text the owner on every paid order
        'driver' => function (array $sms) { // to, message, from, event, order
            $payload = ['to' => $sms['to'], 'from' => $sms['from'], 'text' => $sms['message']];
            $response = fetch()->post('https://api.your-sms-provider.com/send', $payload);

            return $response->status === 200; // false or an exception marks the text as failed
        },
        'events' => ['order.paid', 'order.shipped', 'order.delivered', 'order.cancelled'],
        'templates' => ['order.paid' => fn ($order) => "Thanks! Order #{$order->id} is paid."],
    ],
];
```

From code: `\Leaf\Shop\Sms::send('+233200000000', 'Your order is ready')`.

### Emails

With Leaf Mail installed (`leaf install mail`), Shoply emails the customer on `order.paid`, `order.shipped`, `order.delivered` and `order.cancelled`. **Do not write listeners that send these same emails**, or customers get two.

```php
// config/shop.php
return [
    'notifications' => [
        'enabled' => true,                  // default: on when leafs/mail is installed; false turns emails off
        'admin' => 'orders@store.com',      // also email the owner on every paid order
        'events' => ['order.paid', 'order.shipped', 'order.delivered', 'order.cancelled'],
        'templates' => [
            'order.paid' => function ($order) {
                return ["Thanks for order #{$order->id}", '<p>We will pack it today.</p>']; // [subject, html]
            },
        ],
        'transport' => function (array $mail) { /* subject, body, recipientEmail, recipientName */ },
    ],
];
```

### Outgoing webhooks

Every event is also posted as JSON to each endpoint under `webhooks` (`url`, `secret`, optional `events` such as `['order.*']`). Body: `{ id, event, created_at, data }`. Headers: `X-Shoply-Event`, `X-Shoply-Delivery`, `X-Shoply-Signature: t=<unix>,v1=<hmac sha256 of "<t>.<body>">`. Verify with `\Leaf\Shop\Webhooks::verify($body, $signatureHeader, $secret)`. Failed deliveries are retried by `php leaf shop:webhooks:retry` (schedule it).

### Events

Register listeners in a file loaded on every request, such as `app/routes/index.php`:

```php
use Leaf\Shop\Events;

Events::on('order.paid', function ($order) {
    $customer = $order->customer;
    // anything beyond the built-in email, such as a text message
});

Events::on('order.shipped', function ($order, $update) {
    // notify the customer
});
```

Events: `order.created`, `order.paid`, `order.shipped` (`$order, $update`), `order.delivered` (`$order, $update`), `order.completed`, `order.cancelled`, `order.failed`, `product.created`, `product.updated`, `payment_link.created`, `invoice.created`, `invoice.paid`, `inventory.adjusted` (`$adjustment, $product`).

### Models

`Leaf\Shop\Models\Product`, `Category`, `Order`, `OrderItem`, `Customer`, `ShippingUpdate`, `PaymentLink`, `Invoice`, `WebhookDelivery` are regular Leaf models on the app's own database:

```php
use Leaf\Shop\Models\Order;

$orders = Order::with('customer')->where('status', 'paid')->latest()->get();
```

Order statuses: `pending`, `paid`, `completed`, `cancelled`, `failed`. Order `source`: `storefront`, `admin`, `pos`, `payment_link`. A shipping update does not change the status. For products with `track_stock`, placing an order takes stock off and cancelling puts it back.

---

## Internationalization / i18n: Lingo

```bash
leaf install lingo
```

### Translation Files

```yaml
# app/locales/fr.yml
hero.title: "Bonjour le monde"
greeting.message: "Bonjour, {{ name }}!"
farewell.message: "Au revoir, $name!"
```

### Usage

```php
lingo('hero.title');                          // "Bonjour le monde"
lingo('greeting.message', ['name' => 'John']); // "Bonjour, John!"
```

Blade: `@lingo('hero.title')`

### Modes

| Mode | Strategy | Config |
|---|---|---|
| Route (default) | Adds `/en/`, `/fr/` prefixes to all routes | (none) |
| Header | Uses `Accept-Language` header | `LOCALES_STRATEGY=header` |
| Session | Stores locale in session | `LOCALES_STRATEGY=session` |

### Locale Switching

```php
app()->post('/language/switch', function () {
    lingo()->setCurrentLocale(request()->get('locale'));
});
```

### Locale Info

```php
lingo()->getCurrentLocale();          // 'fr_FR'
lingo()->getCurrentLanguage();         // 'fr'
lingo()->getDefaultLocale();
lingo()->is('fr');
lingo()->getAvailableLocales();        // ['en', 'fr', 'de']
lingo()->getAvailableLocalesWithNames(); // ['en' => 'English', 'fr' => 'Français']
lingo()->url('home');                  // '/fr/home'
lingo()->variants(['en' => '/products', 'fr' => '/produits']);
```

### Multi-language Routes (Route Mode)

```php
app()->get('/products', [
    'lingo.routes' => [
        'en' => '/products',
        'fr' => '/produits',
        'de' => '/produkte',
    ],
    'ProductsController@index'
]);

// Disable localization for a route
app()->get('/api/health', ['lingo.routes' => false, function () { /* ... */ }]);
```

---

## Sitemap Generator

```bash
leaf install sitemap
```

Sitemap auto-generates from your Leaf routes on first request. Regenerate manually:

```php
sitemap()->generate();
```

### Route Config

```php
app()->get('/about', [
    'sitemap' => ['changefreq' => 'monthly', 'priority' => 0.5],
    function () { echo 'About'; }
]);

// Dynamic route with model
app()->get('/blog/{slug}', [
    'sitemap' => [
        'changefreq' => 'weekly',
        'priority'   => 0.8,
        'model'      => \App\Models\Post::class,  // or 'posts' (table name)
        'parameter'  => 'slug',
        'exclude'    => ['status' => 'draft'],
    ],
    'BlogController@show'
]);
```

### Custom Datasources

```php
sitemap()->source(function () {
    $posts = db()->select('posts')->get();

    foreach ($posts as $post) {
        // Map route pattern to actual URL
        sitemap()->map('/blog/{slug}', "/blog/{$post->slug}", [
            'lastmod'    => $post->updated_at,
            'changefreq' => 'weekly',
            'priority'   => 0.8,
        ]);

        // Multi-language URLs
        sitemap()->map('/blog/{slug}', [
            "/en/blog/{$post->slug_en}" => ['changefreq' => 'weekly', 'priority' => 0.8],
            "/fr/blog/{$post->slug_fr}" => ['changefreq' => 'weekly', 'priority' => 0.8],
        ]);

        // Add URL directly (without mapping a route)
        sitemap()->add("/blog/{$post->slug}", [
            'lastmod'    => $post->updated_at,
            'changefreq' => 'weekly',
            'priority'   => 0.8,
        ]);
    }
});
```
