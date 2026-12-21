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

## Module Eight Journal Reflection

### Architecture

Throughout this project, I used Express and Handlebars to render HTML on the server for the customer-facing website. JavaScript was used to implement application logic, retrieve data, and handle requests. The Angular single-page application (SPA) used TypeScript, which extends JavaScript, to provide a more interactive administrative interface. Unlike the server-rendered customer website, the SPA can navigate between views and update trip information without reloading the entire page. Both interfaces ultimately use the same Express API.

MongoDB was a good fit for this application because trip information can be represented as documents containing fields such as the trip code, name, price, and description. MongoDB's document structure maps naturally to JavaScript objects, while Mongoose provides schemas and validation. This makes it relatively easy to work with the data across the application and accommodate changes to the data model.

### Functionality

JavaScript is a programming language, whereas JSON is a text-based data interchange format. JSON represents data but does not contain executable functions or application logic. In Travlr, the Express API returns trip information as JSON, which the Angular application consumes through its HTTP client. The customer-facing travel controller also retrieves JSON from the API and passes the resulting data to a Handlebars template.

One example of refactoring was replacing repeated trip markup with a Handlebars loop that renders trips dynamically. Another was separating the Angular trip card from the trip listing and centralizing API requests in the TripDataService. Reusable UI components reduce duplication, improve consistency, and make changes easier to maintain. Centralizing API calls also allows multiple components to share the same data access logic.

### Testing

HTTP methods communicate the intended operation of an API request. In this project, GET retrieves trip information, POST creates a trip, PUT updates an existing trip, and DELETE removes a trip. An endpoint such as /api/trips/:tripCode identifies a specific trip. Testing these endpoints requires checking response status codes, returned data, and whether the expected changes actually occur in the database.

Adding authentication introduces another layer of testing because a request may be valid but still lack permission to perform an operation. Travlr allows public GET requests but requires a valid administrator JWT for creating, updating, or deleting trips. The project's Postman collection covers successful and unsuccessful login attempts, public reads, unauthorized writes, and authenticated CRUD operations. The documented Newman run passed 22 assertions across 15 requests. This reinforced the importance of testing both expected functionality and cases where the application should reject a request.

### Reflection

As someone with professional experience in frontend development, I found the backend aspects of this course particularly valuable. Although I was already familiar with building user interfaces, this project gave me an opportunity to further develop my understanding of how the frontend, API, database, and authentication layers work together.

The course helped me strengthen my skills in REST API development, MongoDB, Angular, authentication, and endpoint testing. I also gained a better understanding of why security must be enforced on the server rather than relying solely on the frontend. These skills help me become a more well-rounded full stack software engineer and better prepare me for roles that require ownership of an application beyond its user interface.
