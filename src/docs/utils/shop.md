# Shoply <Badge text="BETA - MVC Only" type="warning"/>

Shoply is an ecommerce package for Leaf MVC. It adds products, orders, customers and payments to the app you already have, with a finished admin for whoever runs the store. You build the shop pages your customers see, and Shoply runs everything behind them.

Shoply is based on [Selll](https://github.com/selllhq/selll), an online store platform built on Leaf and in development since 2025. Selll's product, order, customer and checkout code was carried over and repackaged, so any Leaf MVC app can install it as a package.

## Setting up

Install the package, then create its tables:

::: code-group

```bash:no-line-numbers [Leaf CLI]
leaf install shop
php leaf shop:migrate
```

```bash:no-line-numbers [Composer]
composer require leafs/shop
php leaf shop:migrate
```

:::

That is the whole setup. Leaf MVC finds the package and mounts it, so there are no routes to add and no frontend build to run. Open `/shop` in your app and you will see the admin.

Every table Shoply creates is prefixed with `shop_`, so nothing collides with tables your app already has. After you update the package, run `php leaf shop:migrate` again to bring the tables up to date. Your existing rows are kept.

## What you get

| Part | Where | What it is for |
| --- | --- | --- |
| Admin | `/shop` | Products, orders and customers for the store owner |
| Storefront API | `/shop/storefront` | Public endpoints your own pages call to list products and place orders |
| Admin API | `/shop/api` | What the admin itself uses. It sits behind the same guard as the admin |
| Events | `Leaf\Shop\Events` | Hooks your app listens to, such as `order.paid` |

Shoply does not ship a storefront theme. Your product pages, cart and checkout form are yours to design in Blade, React, Vue or whatever your app uses.

## Configuration

Shoply works without any configuration. To change a setting, create `config/shop.php` in your app and return only the keys you want to change:

```php [config/shop.php]
<?php

return [
    'name' => 'Makola Goods',
    'currency' => 'GHS',
];
```

::: details All config options

| Key | Default | What it does |
| --- | --- | --- |
| `path` | `/shop` | Where the admin and both APIs are mounted |
| `name` | Your `APP_NAME` | The store name shown in the admin |
| `currency` | `USD` | The currency orders are placed in |
| `guard` | `null` | A callable that decides who may open the admin. The admin is locked without one |
| `login` | `/auth/login` | Where a signed-out visitor is sent |
| `payments` | `[]` | Set `provider` here to pick a billing provider for the store |
| `uploads` | `[]` | Set `directory` and `url` to change where product photos are stored |

:::

If you change `path`, every URL on this page moves with it. With `'path' => '/store'`, the admin is at `/store` and the storefront API is at `/store/storefront`.

## Protecting the admin

The `guard` setting decides who may open the admin. It is a function that returns `true` for people who are allowed in:

```php [config/shop.php]
<?php

return [
    'guard' => function () {
        $user = auth()->user();

        return $user?->is_admin === true;
    },
];
```

The admin is locked until you set a guard:

- Without a guard, nobody can open the admin, signed in or not. The page explains how to add one, and the admin API answers `403`.
- With a guard, a visitor it turns away is sent to your `login` page, and the admin API answers `401`.

The storefront API is public either way, since your shop pages need it.

::: warning Debug mode opens the admin
While `APP_DEBUG` is on and no guard is set, the admin opens for anyone so you can set up a new install locally. It shows a warning while it is in that state. Set a guard, and turn debug off, before you go live.
:::

## Showing products

Your pages read products from the storefront API. It returns every active product, newest first, with its categories:

```js
const response = await fetch('/shop/storefront/products');
const products = await response.json();
```

Each product has these fields:

| Field | Type | Notes |
| --- | --- | --- |
| `id` | number | |
| `name` | string | |
| `description` | string or null | |
| `price` | number | In the store currency |
| `images` | array | URLs of the product photos |
| `track_stock` | boolean | Whether Shoply counts stock for this product |
| `stock` | number | Units left, when stock is tracked |
| `categories` | array | Each one has a `title` |

To show a single category, pass its title:

```js
const response = await fetch('/shop/storefront/products?category=Bags');
const bags = await response.json();
```

To load one product, add its id to the URL. An archived or missing product returns a `404`.

```js
const response = await fetch('/shop/storefront/products/3');
const product = await response.json();
```

Since the tables live in your own database, you can also skip the API and query the models from a controller:

```php
use Leaf\Shop\Models\Product;

...

public function index()
{
    $products = Product::where('status', 'active')->get();

    return response()->json($products);
}
```

## Taking payments

Payments run through [Leaf Billing](/docs/utils/billing), so Shoply holds no keys of its own. Install billing with the provider you want and add that provider's keys to your `.env` as the billing docs describe:

::: code-group

```bash:no-line-numbers [Stripe]
composer require leafs/billing leafs/stripe
```

```bash:no-line-numbers [PayStack]
composer require leafs/billing leafs/paystack
```

:::

Shoply charges with your default billing provider. To use a different one for the store, set it in your config:

```php [config/shop.php]
<?php

return [
    'payments' => [
        'provider' => 'paystack',
    ],
];
```

### Starting a checkout

Send the customer and the items to the checkout endpoint. Shoply looks up the prices itself, checks the stock, places the order and opens a payment page with your provider.

```js
const response = await fetch('/shop/storefront/checkout', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    customer: { name: 'Ama Mensah', email: 'ama@example.com' },
    items: [{ product_id: 3, quantity: 1 }],
    address: '12 Oxford Street, Osu',
    return_url: 'https://yourapp.com/thanks',
  }),
});

const checkout = await response.json();

window.location.href = checkout.url;
```

The request takes these fields:

| Field | Required | Notes |
| --- | --- | --- |
| `customer.name` | Yes | |
| `customer.email` or `customer.phone` | One of them | |
| `items` | Yes | A list of `product_id` and `quantity` pairs |
| `address` | No | Where the order is going |
| `notes` | No | Anything the customer wants to add |
| `return_url` | No | The page the customer lands on after paying |

A successful call returns `201` with three values: `order` (the order id), `token` (a secret for this order) and `url` (the payment page to send the customer to).

::: tip Prices come from the server
Your page only sends product ids and quantities. Shoply reads the price from the database, so a customer cannot change what they pay by editing the request.
:::

::: warning Apps with CSRF protection
If your app has CSRF protection on, a `POST` to the storefront API from your own page needs the token, or it is refused with a `400`. Send it in an `X-CSRF-TOKEN` header:

```js
headers: {
  'Content-Type': 'application/json',
  'X-CSRF-TOKEN': token,
},
```

On the server the token is `csrf()->token()`, which you can print into your page. Leaf also sets it in an `XSRF-TOKEN` cookie your JavaScript can read.
:::

### When checkout fails

| Status | Meaning |
| --- | --- |
| `422` | The order could not be placed. The `errors` object says why, for example `"items": "Only 2 of Kente tote left"` |
| `502` | The provider could not start the payment. Shoply cancels the order and puts the stock back |
| `503` | Billing is not installed, so the store cannot take payments yet |

### After the customer pays

The provider sends the customer back to Shoply, which confirms the payment and then redirects to your `return_url` with `order`, `token` and `status` added to the query string. The status is `paid` or `failed`.

Use the order id and token on that page to show the customer their order:

```js
const params = new URLSearchParams(window.location.search);
const order = params.get('order');
const token = params.get('token');

const response = await fetch(`/shop/storefront/orders/${order}?token=${token}`);
const details = await response.json();
```

The token is what proves the visitor placed the order. An order id without the right token returns a `404`.

If you leave out `return_url`, Shoply shows a plain confirmation page of its own.

### Webhooks

A customer can pay and then close the tab before they get back to your site. To make sure that order is still marked as paid, point your provider's webhook at:

```txt:no-line-numbers
https://yourapp.com/shop/storefront/webhook
```

Shoply handles `checkout.session.completed` from Stripe and `charge.success` from Paystack. The webhook route is exempt from CSRF checks, so there is nothing to add to your CSRF config.

### Orders without online payment

For pay-on-delivery or orders you will collect payment for yourself, use the orders endpoint. It takes the same fields as checkout, without `return_url`, and places a pending order without opening a payment page:

```js
const response = await fetch('/shop/storefront/orders', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    customer: { name: 'Ama Mensah', phone: '+233200000000' },
    items: [{ product_id: 3, quantity: 2 }],
  }),
});

const order = await response.json();
```

The store owner can then mark the order as paid in the admin. If billing is installed, a pending order also has a payment link in the admin that can be copied and sent to the customer.

## Reacting to orders

Shoply does not send emails or texts. It fires an event when something happens in the store, and your app decides what to do about it. Register your listeners in a file that loads on every request, such as `app/routes/index.php`:

```php [app/routes/index.php]
use Leaf\Shop\Events;

Events::on('order.paid', function ($order) {
    $customer = $order->customer;

    // email the receipt to $customer->email
});

Events::on('order.shipped', function ($order, $update) {
    // text the customer the shipping update
});
```

These are the events Shoply fires:

| Event | Fired when | Arguments |
| --- | --- | --- |
| `order.created` | An order is placed | `$order` |
| `order.paid` | A payment is confirmed, or the owner marks the order as paid | `$order` |
| `order.shipped` | The owner posts a shipping update | `$order`, `$update` |
| `order.completed` | The owner completes the order | `$order` |
| `order.cancelled` | The owner cancels the order | `$order` |
| `order.failed` | A payment could not be started or did not go through | `$order` |
| `product.created` | A product is added | `$product` |
| `product.updated` | A product is edited | `$product` |

## Stock

Stock tracking is a per-product choice, set on the product's page in the admin. For a product that tracks stock:

- Placing an order takes the ordered quantity off the stock.
- Cancelling an order, or a failed payment, puts it back.
- An order for more than what is left is refused with a `422`.

Products that do not track stock can always be ordered.

## Product photos

Photos uploaded in the admin are saved to `public/uploads/shop` and served from `/uploads/shop`. To store them somewhere else, set both the folder and the URL it is served from:

```php [config/shop.php]
<?php

return [
    'uploads' => [
        'directory' => '/var/www/storage/shop',
        'url' => 'https://cdn.yourapp.com/shop',
    ],
];
```

## Querying your store

Shoply's models are regular Leaf models, so you can use them anywhere in your app for reports, exports or pages of your own:

```php
use Leaf\Shop\Models\Order;

...

public function sales()
{
    $orders = Order::with('customer')
        ->where('status', 'paid')
        ->latest()
        ->get();

    return response()->json($orders);
}
```

The models are `Product`, `Category`, `Order`, `OrderItem`, `Customer` and `ShippingUpdate`, all in the `Leaf\Shop\Models` namespace. An order moves through these statuses: `pending`, `paid`, `completed`, `cancelled` and `failed`.
