# Travlr Getaways | CS 465

Travlr has two interfaces. Express renders the public trip catalog with
Handlebars. Angular runs the administrator SPA, which lists, creates,
updates, and deletes trips using the same Express API and MongoDB records.

## Run the local demo

Use Node.js 22.12 or newer, npm, and MongoDB running locally on port 27017.
From the extracted `travlr` directory:

```sh
npm ci
npm run setup:demo
npm run seed
npm start
```

The setup command writes a private `.env.local`, creates a local demo admin,
and prints that account's login. The starter `.env.example` documents the
settings, so no private .env file or legacy write flag is necessary. Use the
generated credentials only for this isolated demo. The seed adds three
sample trips without removing existing records.

In a second terminal, from that same project directory:

```sh
cd app_admin
npm ci
npm start
```

- Public trip catalog: http://127.0.0.1:3000/travel
- Admin sign-in: http://localhost:4200/login

## How security works

The public GET endpoints remain accessible. To add, update or delete trips,
the Angular admin SPA sends its signed token in the Bearer header. Express
verifies the signature, expiry, issuer, audience and admin role. Angular
also redirects signed-out users to sign-in from the listing and form routes;
that improves the interface but does not replace server enforcement.

MongoDB stores each administrator's unique email, name, role, salted scrypt
hash and salt, not the plaintext password. The user registration API
requires the setup key so a visitor cannot grant themselves write access.
Removing the key disables registration without disabling existing accounts.
This is a local class demo. A deployed site would require HTTPS, managed
administrator enrollment, a shared rate limiter, and stronger session
lifecycle controls.

## Verify

Use the isolated demo database. Import `Travlr-Module7.postman_collection.json`
in Postman, put the local `TRAVLR_ADMIN_SETUP_KEY` in the `setupKey` variable,
and run the collection. It creates a fictional administrator and verifies
registration, invalid and valid login, public reads, failed writes without
a token, and successful authenticated add, update and delete. It cleans up
the fixture trip. Rerun only on a disposable test database.

The supplied run used Newman (the Postman collection runner) against Express
and MongoDB. It passed 22 assertions across 15 requests. The Angular build
compiled, and browser verification showed signed-out users redirected,
incorrect passwords rejected, and authenticated users able to add, recover,
edit and delete the fixture trip. Browser screenshots and short test logs
are in `proof/`.
