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

::: tip Updating from an older version
Composer treats each `0.x` as a breaking release, so an app on an older version will not pick up `0.5` with `composer update`. Ask for it by version, then migrate:

```bash:no-line-numbers
composer require leafs/shop:^0.5
php leaf shop:migrate
```

:::

## What you get

| Part | Where | What it is for |
| --- | --- | --- |
| Admin | `/shop` | Products, stock, orders, customers, invoices, payment links, a point of sale, delivery zones, and users and permissions |
| Storefront API | `/shop/storefront` | Public endpoints your own pages call to list products and place orders |
| Admin API | `/shop/api` | What the admin itself uses. It sits behind the same guard as the admin |
| Events | `Leaf\Shop\Events` | Hooks your app listens to, such as `order.paid` |
| Hosted pages | `/shop/pay/{token}`, `/shop/invoice/{token}`, `/shop/receipt/{token}` and `/shop/track/{token}` | Pages you send to a customer to pay a link, read an invoice, keep a receipt or follow a delivery |

The admin follows the layout and wording of Shopify's admin, so someone who has run a Shopify store already knows where things are: Orders with a payment status and a fulfillment status, Products with Inventory under it, Customers, and Settings at the bottom.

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
| `user` | Leaf Auth | A callable that returns the id of the signed-in person. See [Staff and roles](#staff-and-roles) |
| `payments` | `[]` | Set `provider` here to pick a billing provider for the store |
| `uploads` | `[]` | Set `directory` and `url` to change where product photos are stored |
| `notifications` | `[]` | Controls the emails Shoply sends. See [Email notifications](#email-notifications) |
| `webhooks` | `[]` | Endpoints that receive every store event. See [Sending webhooks](#sending-webhooks) |
| `invoice_prefix` | `INV-` | What invoice numbers start with |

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

## Standalone mode <Badge text="New in 0.5" type="tip"/>

Shoply can be the whole app. Use this when your storefront is a separate site, such as a React app on its own domain, or when you only sell in person and need nothing but the admin and the point of sale.

```php [config/shop.php]
<?php

return [
    'standalone' => true,
];
```

Standalone mode changes three things:

- **Shoply takes the root.** The admin is at `/`, its API at `/api` and the storefront API at `/storefront`. The Leaf welcome page no longer shows. Set `path` if you want it mounted somewhere else.
- **Shoply signs your staff in.** There is no app sign-in to lean on, so staff sign in at `/login` with an email and a password. You do not need a `guard` or a `user` setting.
- **Another site can call the storefront API**, once you list it under `cors`.

### The first owner

Create the first owner from the server. The command asks for a password:

```bash:no-line-numbers
php leaf shop:owner you@example.com
```

Run it again with the same email to reset a forgotten password.

In debug mode, opening the store for the first time shows a setup page that creates the owner in the browser. That page is off on a live server, so a stranger cannot claim a store that has no owner yet.

Add the rest of your team in the admin under Settings, then Users and permissions. Each person gets an email, a role and a password.

- Passwords are hashed and never returned by the API.
- Five wrong passwords lock an account for 15 minutes.
- Changing someone's password signs them out everywhere.

### A storefront on another domain

List the sites that may call the storefront API, and tell the admin where your shop lives:

```php [config/shop.php]
<?php

return [
    'standalone' => true,
    'cors' => ['https://mystore.com'],
    'store_url' => 'https://mystore.com',
];
```

Your storefront then calls Shoply by its full address:

```js
const response = await fetch('https://shop.mystore.com/storefront/products');
const products = await response.json();
```

| Key | Default | What it does |
| --- | --- | --- |
| `standalone` | `false` | Mounts Shoply at the root and turns on its own sign-in |
| `cors` | None | The origins that may call the storefront API. Use `['*']` for any |
| `store_url` | None | Where View store in the admin goes |

Only `/storefront` is opened to other sites. The admin API never is. `cors` also works without standalone mode, for an app that serves its storefront from a second domain.

## Staff and roles

The guard decides who gets into the admin. Roles decide what each person can do once they are in. Open Settings in the admin, then Users and permissions, to add your staff and give each of them a role.

A role is a set of permissions:

| Permission | Lets them |
| --- | --- |
| `products.read` | See products and categories |
| `products.write` | Create, edit, archive and import products |
| `inventory.adjust` | Change stock levels |
| `inventory.history` | See the stock history: every change to stock, with who made it and why |
| `orders.read` | See orders, customers and payment links |
| `orders.write` | Create orders, take payment, ship and complete them |
| `pos.sell` | Use the point of sale, take payment for counter sales and void unpaid ones |
| `refunds` | Cancel an order that was already paid. Shoply restocks it and tells the customer. The money itself is refunded by hand, from your payment provider |
| `finance.read` | See invoices and revenue |
| `settings` | Change store settings |
| `staff.manage` | Manage staff and roles |
| `webhooks` | Reserved for a webhooks screen, which does not exist in the admin yet |

Shoply creates five roles for you. You can edit all of them except owner, or make your own.

| Role | Can do |
| --- | --- |
| Owner | Everything |
| Manager | Everything except managing staff and roles |
| Cashier | See products and orders, and sell at the counter |
| Inventory | Manage products and change stock |
| Finance | See orders, invoices and revenue |

Each person on the team is matched by the `user_id` your app's sign-in gives them. Shoply reads it from Leaf Auth. If your app signs people in another way, tell Shoply who is signed in with the `user` setting:

```php [config/shop.php]
<?php

return [
    'user' => function () {
        return session()->get('admin_id');
    },
];
```

The function returns the person's id, or an array with `id`, `name` and `email`.

A few rules keep the team from locking itself out:

- A store with no staff treats everyone the guard lets in as an owner, so updating changes nothing until you add your team.
- The first time you add someone, Shoply also adds you as an owner. If it cannot tell who you are, the first person you add has to be an owner.
- Once the team has people on it, a signed-in person who is not on the team gets a `403`.
- The store always keeps at least one owner, and a role that still has people on it cannot be deleted.

Every admin route checks the role on the server and answers `403` when it does not allow the request. The admin also hides the pages and buttons a role cannot use.

::: warning Your guard still comes first
A cashier has to get past the guard before their role counts. If your guard only lets in `is_admin` users, widen it to everyone who works in the store, and let roles do the rest.
:::

To check a permission in your own code:

```php
use Leaf\Shop\Permissions;

$canRefund = Permissions::can('refunds');
```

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
| `sku` | string or null | Your own code for the product |
| `barcode` | string or null | The code printed on the product |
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

The provider sends the customer back to Shoply, which confirms the payment and then redirects to your `return_url` with `order`, `token` and `status` added to the query string. The status is the order's status: `paid` when the payment went through, and `pending` when the customer left the payment page without paying or the payment was declined. A pending order can still be paid later.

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

## SKUs and barcodes

Every product can carry a `sku` and a `barcode`, set on the product's page in the admin. Both are optional and unique: saving a second product with the same value is refused with a field error. The product search in the admin matches the name, the SKU and the barcode.

## Point of sale

Open Point of sale in the admin to sell at the counter. Click the scan box and scan a barcode with a USB or Bluetooth scanner, or type a SKU and press Enter. Each scan adds one to the cart, and the same code again adds another. For goods with no code on them, type part of the name and pick the product from the list. A Scan with camera button reads barcodes with the camera of a phone or laptop, in any browser, on a page served over HTTPS.

When the cart is right, choose how the customer paid: cash, card terminal or transfer. Shoply cannot see your till or terminal, so it never marks a counter sale as paid on its own. Picking the method is what records the payment and fires `order.paid`.

- A sale does not need a customer. It is filed under a single Walk-in customer, and the order's `source` is `pos`.
- To put a sale on someone's record, add a customer with a name and a phone number or email. They get the same messages as an online buyer.
- Type what the customer handed over under Cash given and the till shows the change. The cash given is saved on the order, and both are printed on the receipt.
- Stock is checked the same way as online checkout, so you cannot sell more than you have.
- The method is saved on the order as `payment_provider`: `cash`, `terminal` or `transfer`.
- A counter sale closes as soon as it is paid, since the customer already has the goods.

After a sale, Print receipt opens a receipt sized for an 80mm receipt printer. It also prints on plain paper.

### Barcode labels <Badge text="New in 0.4" type="tip"/>

A product with no barcode of its own can still be scanned. Give it a SKU on the product page, where Shoply can generate one from the name, then press Print label. Shoply draws a Code 128 barcode of the product's barcode, or of its SKU when it has none. Those are the same two codes the till looks up.

Print labels on the Products screen prints one for every active product in the list.

- Labels are 50 by 30 mm with the name, the code and the price. Print at 100% scale so the bars keep their width.
- The sheet has a Copies of each control.
- From your own code, open `/shop/labels?ids=1,2,3&copies=2`. It needs the `products.read` permission.

## Quantity prices <Badge text="New in 0.4" type="tip"/>

Quantity prices are for wholesale. On a product, under Price, add a quantity price break: a quantity and a lower price. Someone who buys that many or more pays the lower price for each one. A product can have several breaks.

| Buys | Pays each |
| --- | --- |
| 1 to 5 | 45.00 |
| 6 to 11 | 42.00 |
| 12 or more | 40.00 |

- The price is worked out on the server for every kind of order: the storefront, the till, orders made by hand and product payment links.
- The same product on two lines of an order counts as one quantity.
- A quantity price has to start at 2 or more and be lower than the regular price.

The storefront API returns the breaks on each product as `price_tiers`, so your product page can show them:

```json
{
  "id": 3,
  "name": "Milo 400g",
  "price": 45,
  "price_tiers": [
    { "min": 6, "price": 42 },
    { "min": 12, "price": 40 }
  ]
}
```

To work out a price in your own code, ask the product:

```php
use Leaf\Shop\Models\Product;

$product = Product::find(3);
$price = $product->priceFor(12);
```

## Delivery <Badge text="New in 0.4" type="tip"/>

An order can be picked up or delivered. In the admin, open Settings, then Shipping and delivery, and list the zones you deliver to and what each costs. The rate is added to the order total. It always comes from the zone, never from the request.

Your checkout page reads the zones, then sends the customer's choice with the order:

```js
const response = await fetch('/shop/storefront/delivery');
const { zones } = await response.json();
const zone = zones[0];

const delivery = {
  method: 'delivery',
  zone_id: zone.id,
  address: '12 Ring Rd, Osu',
};

await fetch('/shop/storefront/checkout', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ customer, items, delivery }),
});
```

- `method` is `delivery` or `pickup`. Leave `delivery` out and the order works as it always has.
- With no zones set up, delivery is free and needs only an address. Once there are active zones, a delivery has to name one.

### Delivery updates

On an order, Add delivery update records where it is: preparing, ready for pickup, out for delivery, delivered or failed. Add the courier's name and phone and the customer sees them.

- Every update is emailed and texted to the customer, and shown on a page they can follow at `/shop/track/{token}`. Copy tracking link on the order gives you the link.
- Updates fire `order.shipped`, and `order.delivered` when the status is delivered. Both carry the order and the update.
- A paid order closes itself when its delivery is marked delivered.

## Payment links

A payment link is a page you can send by message or print on a card, for a deposit, a custom job or a single product. Make one under Payment links in the admin, choose a fixed amount or a product with a quantity, and copy the link.

The customer opens `/shop/pay/{token}`, enters a name and email, and is sent to your billing provider's payment page. Paying records an ordinary order with `source` set to `payment_link`, so stock, events and the Orders screen treat it like any other sale.

- A link can be paused and reopened. A single-use link closes itself when its first payment lands. Two people who open it before either has paid can both pay.
- A link for a product follows the product's current price. A link for an amount keeps that amount.
- Links need [Leaf Billing](#taking-payments), the same as checkout. Without it, the page says online payment is not set up.
- The page's own `POST` is exempt from CSRF checks, like the payment webhook.

## Invoices

Open an order and press Invoice to issue one (Print invoice once the order is paid), or use Invoices under Orders in the admin to write one for a job that has no order. Each invoice gets a number, such as `INV-0001`, and a page at `/shop/invoice/{token}` that you can send to the customer. The page prints cleanly, so Print, then Save as PDF in the browser gives a PDF copy.

An invoice is a snapshot. Its lines and total are copied when it is issued, so changing a product's price later does not rewrite an invoice the customer already has. Asking for the invoice of the same order again returns the one that exists.

- When an order is paid, its invoice is marked as paid too. An invoice without an order is marked as paid by hand.
- If the invoice belongs to an unpaid order and billing is installed, the page shows a Pay online button.
- To change the start of the number, set `invoice_prefix` in your config.

## Printing orders <Badge text="New in 0.4" type="tip"/>

An order can go on paper three ways, from the buttons at the top of the order:

- **Print order** is the sheet for the team that packs it. It lists every item with a tick box, the quantity, the SKU and barcode, then the customer and their phone, where the order is going, the customer's note and any staff comments. A box at the top says PAID, or NOT PAID with the amount to collect.
- **Print invoice** is for the customer and shows once the order is paid. The invoice is stamped Paid, and printing it again gives the same invoice number.
- **Print receipt** is the till receipt, also shown once the order is paid.

On the Orders list, Print to fulfill prints a sheet for every unfulfilled order on screen, one order to a page, so a morning's orders can be handed to the team in one go.

The order sheet is for staff only, since it carries customer details and staff comments. Anyone who can see orders or use the point of sale can print it. From your own code, open `/shop/orders/print?ids=4,7` for those orders, or leave `ids` out for every open order. Add `&print=1` to open the print dialog straight away.

## Order timeline <Badge text="New in 0.4" type="tip"/>

Every order keeps a history: when it was placed and where, payments, delivery updates, fulfillment, cancellation, and each email and text the store sent about it. Changes made in the admin or at the till carry the name of the staff member who made them. A customer checking out on your storefront is never named as staff.

Staff can also leave comments on an order for each other. Customers never see them.

The name on an event comes from the person's staff record. If your app does not use Leaf Auth, your `user` setting can return a name too:

```php [config/shop.php]
<?php

return [
    'user' => function () {
        $id = session()->get('admin_id');
        $name = session()->get('admin_name');

        return ['id' => $id, 'name' => $name];
    },
];
```

The history is kept in `shop_order_events`. Orders placed before you updated still show their main moments.

## Email notifications

Shoply emails the customer when their order is paid, on every delivery update and when it is cancelled. Each email lists the items and the total. Install [Leaf Mail](/docs/utils/mail/) and set it up as you would for any Leaf app, and the emails start on their own:

```bash:no-line-numbers
leaf install mail
```

Counter sales filed under the Walk-in customer have no email address, so nothing is sent for them.

To also get an email yourself every time an order is paid, add your address:

```php [config/shop.php]
<?php

return [
    'notifications' => [
        'admin' => 'orders@yourstore.com',
    ],
];
```

::: details All notification options

| Key | Default | What it does |
| --- | --- | --- |
| `enabled` | On when Leaf Mail is installed | Set to `false` to send no emails |
| `admin` | None | An address that is told about every paid order |
| `events` | All four | Which of `order.paid`, `order.shipped`, `order.delivered` and `order.cancelled` send an email |
| `templates` | Shoply's own | Your own subject and HTML for an event |
| `transport` | Leaf Mail | A function that sends each email through something else |

:::

To write an email yourself, add a template for its event. It receives the order and returns the subject and the HTML:

```php [config/shop.php]
<?php

return [
    'notifications' => [
        'templates' => [
            'order.paid' => function ($order) {
                $subject = "Thanks for order #{$order->id}";
                $html = '<p>We will pack it today.</p>';

                return [$subject, $html];
            },
        ],
    ],
];
```

A template for `order.shipped` or `order.delivered` also receives the delivery update as its second argument. A mail server that is down never fails the order: the error is kept in `Leaf\Shop\Notifications::$errors` instead.

::: warning Emails are on by default
If your app already has Leaf Mail installed, installing Shoply starts these emails. Set `'enabled' => false` if you send your own.
:::

## SMS <Badge text="New in 0.4" type="tip"/>

Shoply texts the customer when an order is paid, on every delivery update and when an order is cancelled. It does not talk to an SMS company itself. You give it a `driver`, a function that sends one text with the provider you use, and you can swap providers by changing only that function:

```php [config/shop.php]
<?php

return [
    'sms' => [
        'from' => 'MyStore',
        'driver' => function (array $sms) {
            $payload = [
                'to' => $sms['to'],
                'from' => $sms['from'],
                'text' => $sms['message'],
            ];

            $response = fetch()->post('https://api.your-sms-provider.com/send', $payload);

            return $response->status === 200;
        },
    ],
];
```

The driver receives `to`, `message`, `from`, `event` and `order`. Return `false` or throw and the text is marked as failed. A failed text never fails the order.

::: details All SMS options

| Key | Default | What it does |
| --- | --- | --- |
| `driver` | None | The function that sends one text. With no driver, no texts are sent |
| `from` | None | The sender name handed to the driver |
| `admin` | None | A number that is told about every paid order |
| `events` | All four | Which of `order.paid`, `order.shipped`, `order.delivered` and `order.cancelled` send a text |
| `templates` | Shoply's own | Your own wording for an event. A function that receives the order and returns the text |

:::

Customers need a phone number on their record. Numbers are passed to the driver as typed. To send a text from your own code:

```php
use Leaf\Shop\Sms;

Sms::send('+233200000000', 'Your order is ready');
```

### Writing to a customer

Open a customer and press Send message to email or text them by hand. The customer page and each order's timeline list every message the store sent, with the ones that failed and why.

## Importing from Shopify

Products and customers both come across from the CSV files Shopify exports. Each import has a Preview that shows what will happen before anything is saved.

### Products

In Shopify, open Products, choose Export and download the products CSV. In the Shoply admin, open Products, press Import, choose the file and press Preview to see what will happen. Then press Import.

Shoply reads the title, description, type (as the category), SKU, barcode, price, inventory quantity, shipping flag, images and status. Draft and archived products come in archived.

- Shopify renamed the columns in this file: "Handle" is now "URL handle", "Variant Price" is "Price" and so on. Shoply reads both the new names and the old ones.
- When Shopify lists several barcodes for a product, the first one is kept.
- Shoply has no product variants. Shopify writes one row per variant, so only the first variant of each product is imported, and the report says how many were skipped.
- Images are kept as the URLs Shopify gave. They are not downloaded, so keep the Shopify files available until you upload your own.
- If a SKU or barcode already belongs to a different product, the product is imported with that field left empty and the report says so.

::: warning Importing updates products that match
A row updates the product with the same SKU, or the same name when the row has no SKU. Its name, price, status and stock are replaced with what is in the file, so run Preview first if your store already has products, and expect a second import to reset stock to the file's numbers.
:::

### Customers

In Shopify, open Customers, choose Export and download the customers CSV. In the Shoply admin, open Customers and press Import. This needs the `orders.write` permission.

Shoply reads the first and last name, email, phone, default address, city, country code and note.

- A row needs an email or a phone number, because that is how a customer is recognised. Rows with neither are skipped and listed in the report.
- Running the same file again makes no copies. A row updates the customer with the same email, or the same phone number when it has no email.
- A value in the file replaces the one in Shoply. An empty cell leaves what Shoply has alone.
- Marketing consent, tags, total spent and total orders are not imported. Past orders stay in Shopify.

## Exporting products

On the Products page, press Export to download every product as a CSV in Shopify's product format. Tick some products first and the Export in the bar above the list downloads only those. The file opens in a spreadsheet, imports into Shopify, and imports back into Shoply or another Shoply store.

- Each product is written as a single variant, with its name, description, categories (as Type), status, SKU, barcode, price, stock and pictures.
- Pictures are written as full URLs, so the store has to be reachable from the internet for another system to fetch them.
- Quantity prices and stock history are not in the file.

From your own code, call `GET /shop/api/export/shopify`, with `ids=1,2,3` for only those products. It needs the `products.read` permission.

## Selecting several products

Tick the box beside products on the Products page to act on them together: print their labels, export them, archive them or set them as active. The box in the header ticks everything in the current view.

## Reacting to orders

Shoply fires an event when something happens in the store, so your app can do more than the built-in emails: send a text, update a spreadsheet, start a delivery. Register your listeners in a file that loads on every request, such as `app/routes/index.php`:

```php [app/routes/index.php]
use Leaf\Shop\Events;

Events::on('order.paid', function ($order) {
    $customer = $order->customer;

    // text a thank-you to $customer->phone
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
| `order.shipped` | A delivery update is added | `$order`, `$update` |
| `order.delivered` | A delivery update marks the order delivered | `$order`, `$update` |
| `order.completed` | The order is fulfilled: by staff, when a counter sale is paid, or when a paid order is delivered | `$order` |
| `order.cancelled` | The owner cancels the order | `$order` |
| `order.failed` | The payment page could not be opened, so the order was dropped and its stock put back | `$order` |
| `product.created` | A product is added in the admin. Imported products do not fire it | `$product` |
| `product.updated` | A product is edited. Archiving and unarchiving do not fire it | `$product` |
| `payment_link.created` | A payment link is made | `$link` |
| `invoice.created` | An invoice is issued | `$invoice` |
| `invoice.paid` | An invoice is marked as paid | `$invoice` |
| `inventory.adjusted` | A tracked product's stock changes | `$adjustment`, `$product` |

## Sending webhooks

Every event above can also be posted to another system, such as an accounting tool or your own service. List the endpoints in your config:

```php [config/shop.php]
<?php

return [
    'webhooks' => [
        [
            'url' => 'https://example.com/hooks/shoply',
            'secret' => _env('SHOPLY_WEBHOOK_SECRET'),
            'events' => ['order.*', 'product.created'],
        ],
    ],
];
```

Leave `events` out to receive every event. `order.*` matches every order event.

Each delivery is a JSON `POST`:

```json
{
  "id": "6c1f0f0e-...",
  "event": "order.paid",
  "created_at": "2026-12-10T09:00:00+00:00",
  "data": {
    "order": { "id": 12, "total": 49.5, "status": "paid", "items": [] }
  }
}
```

`order.shipped` also carries `data.shipping_update`. Your endpoint should answer with a `2xx` status within 5 seconds.

| Header | What it holds |
| --- | --- |
| `X-Shoply-Event` | The event name |
| `X-Shoply-Delivery` | A unique id that stays the same across retries, so you can ignore repeats |
| `X-Shoply-Signature` | `t=<unix time>,v1=<signature>`. The signature is the hex HMAC-SHA256 of `<t>.<raw body>` with your secret |

If the receiving app is a Leaf app with Shoply installed, it can check the signature in one call:

```php
use Leaf\Shop\Webhooks;

...

public function receive()
{
    $body = file_get_contents('php://input');
    $signature = request()->headers('X-Shoply-Signature') ?? '';
    $secret = _env('SHOPLY_WEBHOOK_SECRET');

    if (!Webhooks::verify($body, $signature, $secret)) {
        return response()->json(['error' => 'Bad signature'], 401);
    }

    return response()->json(['received' => true]);
}
```

A signature older than five minutes is refused, so a captured request cannot be replayed.

Every delivery is logged in the `shop_webhook_deliveries` table. A failed one is tried again when you run the retry command, up to 5 attempts in total, so add it to your scheduler:

```bash:no-line-numbers
php leaf shop:webhooks:retry
```

An endpoint that is down never blocks the order or product action that triggered it. Webhooks are sent during the request, so each slow endpoint can add up to 5 seconds to it.

## Stock

Stock tracking is a per-product choice, set on the product's page in the admin. For a product that tracks stock:

- Placing an order takes the ordered quantity off the stock.
- Cancelling an order puts it back. So does a checkout whose payment page could not be opened.
- An order that is waiting for payment keeps its stock until it is paid or cancelled. A customer who leaves the payment page leaves a pending order behind, and it holds its stock until someone cancels it in the admin.
- An order for more than what is left is refused with a `422`. When two orders arrive together for the last one, one gets it and the other gets the `422`.

Products that do not track stock can always be ordered.

### Inventory history

Every change to a tracked product's stock is written to a ledger, so you can always see how a number got to where it is. Each row has the date, what happened, who did it and the quantities afterwards.

Shoply keeps three numbers for a product:

- **Available** is what can still be sold. This is the product's `stock`.
- **Committed** is held by orders that are placed but not completed yet.
- **On hand** is what is physically in the store: available plus committed.

| Activity | Committed | Available | On hand |
| --- | --- | --- | --- |
| Order created | +n | -n | |
| Order completed | -n | | -n |
| Order cancelled | -n | +n | |
| Point of sale sale | | -n | -n |
| Restock or correction | | +n or -n | +n or -n |
| Shopify import | | set to the file's quantity | follows |

Orders, counter sales and imports write their own rows. To change stock by hand, open the product and press Adjust, then enter the change and a reason. Use a minus to remove stock. This needs the `inventory.adjust` permission. The product's history sits under the form, and Inventory adjustments in the admin lists every change with filters for product, type, person and date. Both need the `inventory.history` permission, which only the owner has until you give it to a role. Someone without it can still adjust stock, and their change is still recorded under their name.

To move stock from your own code, go through the `Inventory` service so the change lands in the ledger:

```php
use Leaf\Shop\Models\Product;
use Leaf\Shop\Services\Inventory;

$product = Product::find(3);
$change = ['available' => 10];
$details = ['note' => 'Supplier delivery'];

Inventory::record($product, 'manual_restock', $change, $details);
```

Each row also fires an `inventory.adjusted` event with the adjustment and the product.

::: warning Do not write to `stock` directly
A direct `$product->stock = 5` skips the ledger, and the history stops matching the number. Use `Inventory::record()` for a change, or `Inventory::set($product, 5)` to move a product to an exact quantity.
:::

::: tip Updating a store with open orders
The first `php leaf shop:migrate` after updating counts the stock held by open orders as committed. Stock you already had counts as available, with no history from before the update.
:::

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

The models are `Product`, `Category`, `Order`, `OrderItem`, `Customer`, `ShippingUpdate`, `PaymentLink`, `Invoice` and `WebhookDelivery`, all in the `Leaf\Shop\Models` namespace. An order's `source` says where it came from: `storefront`, `admin`, `pos` or `payment_link`. An order moves through these statuses: `pending`, `paid`, `completed`, `cancelled` and `failed`.
