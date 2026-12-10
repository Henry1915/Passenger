# Best Ride – Passenger App

Installable web app (PWA) for passengers: phone-code sign-in, pickup/destination search, ride options with fare estimates and nearby availability, driver assigned and live tracking, trip in progress with an SOS button, completion with rating, trip history, help and safety (reports, emergency number), profile and notifications.

It has **no backend of its own**. It uses the shared backend that lives in the `best-ride-website` project.

## Deploy
1. Deploy `best-ride-website` first (it hosts `/api/*`).
2. In `netlify.toml` here, replace `YOUR-BEST-RIDE-WEBSITE.netlify.app` with that site's address.
3. Create a Netlify site from this folder (publish directory `public`).
4. On the website project add this app's domain to `ALLOWED_ORIGINS`.

## Run locally
Put this folder next to `best-ride-website`, then `npm run local` (http://localhost:8890). Phone codes are shown on screen in local mode.

## Notes
- Maps use OpenStreetMap tiles (configurable with `MAP_TILE_URL` on the backend); a drawn street grid shows if tiles cannot load. Replace the free tile and search services before production volume.
- Fares come from the backend's `PRICING_JSON`. Fare rules are not decided in the spec, so without it estimates read "Fare to be confirmed".
- The driver's location is shown only while it is fresh; after 45 seconds it is flagged as not updating.
- `public/demo.js` is only for the interactive preview; `index.html` does not load it.
