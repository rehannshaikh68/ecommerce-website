# nivo Store / ElectroMart on Vercel

This folder is the MERN store prepared so it can run on Vercel instead of the
alwaysdata subdomain. It builds and the API was tested locally against a real
MongoDB. Nothing here is deployed yet.

## What was changed

- **Backend runs as one serverless function.** `api/index.js` hands every `/api/*`
  request to the same Express app. `backend/server.js` is now only for running
  locally.
- **Database connection is cached** (`backend/config/db.js`) so warm function
  instances reuse it instead of reconnecting on every request.
- **Product images are stored in MongoDB** (`ProductImage` model, served from
  `GET /api/images/:id`). Vercel has no writable disk, so files cannot be saved
  to `backend/uploads` there.
- **Big photos are shrunk in the browser before upload** (`utils/compressImage.js`),
  because Vercel rejects request bodies over 4.5 MB. Uploads are capped at 4 MB.
- **Frontend calls `/api` on its own domain**, so no API URL has to be configured.
- **Razorpay test-mode option rebuilt** to match the live site. It stays hidden
  unless both Razorpay keys are set, and checkout falls back to Cash on Delivery.
- **Hero image shrunk** from 8 MB to 177 KB, and `index.html` got a page title
  and the mobile viewport tag (both were missing from the repo).
- **Unused duplicate image folders removed** (about 45 MB that nothing imported).
- **`scripts/setup-db.js`** creates the admin account and fills an empty
  database with the product list.

## What you need

Two free accounts, both sign in with Google:

1. **MongoDB Atlas** for the database. Free, no card needed.
2. **Vercel** for hosting.

## Step 1: Create the MongoDB Atlas database

1. Open https://www.mongodb.com/cloud/atlas/register and sign in with Google.
2. Create a free **M0** cluster (any region close to India, for example Mumbai).
3. **Database Access** -> Add New Database User. Use letters and numbers only in
   the password (no `@`, `:` or `/`).
4. **Network Access** -> Add IP Address -> **Allow access from anywhere**
   (`0.0.0.0/0`). Vercel functions have no fixed IP, so the allowlist has to be open.
5. **Clusters** -> Connect -> Drivers -> copy the connection string, put your
   password in it, and add the database name `electromart` before the `?`:

   ```
   mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/electromart?retryWrites=true&w=majority
   ```

## Step 2: Environment variables on Vercel

Set these in the Vercel project under **Settings -> Environment Variables**
(or with `vercel env add`).

| Name | Required | What it is |
| --- | --- | --- |
| `MONGO_URI` | yes | The Atlas connection string from step 1 |
| `JWT_SECRET` | yes | Long random text. Changing it later logs every user out |
| `RAZORPAY_KEY_ID` | no | Razorpay **test mode** key id. Without it the online payment option is hidden |
| `RAZORPAY_KEY_SECRET` | no | Razorpay test key secret, needed together with the id |

`ADMIN_EMAIL` and `ADMIN_PASSWORD` are only used by the setup script in step 4.

## Step 3: Deploy

**From this folder (Vercel CLI):**

```bash
npm install -g vercel     # once
vercel login              # opens a browser sign-in
vercel --prod             # run inside this folder
```

**Or from GitHub:** push this folder to a repository, then on
https://vercel.com/new import that repository. Vercel reads `vercel.json`, so
leave the build settings alone.

The build command is `npm run build --prefix frontend`, the output folder is
`frontend/dist`, and `api/index.js` is the serverless function.

## Step 4: Fill the database once

```bash
MONGO_URI="mongodb+srv://..." node scripts/setup-db.js
```

That creates the admin account (`admin@electromart.com` with `ADMIN_PASSWORD`,
default `Admin@12345`) and inserts the six sample products if the database is
empty. Add `--from-live` to copy the product list from the current alwaysdata
site instead of the samples.

Running it again resets the admin password back to `ADMIN_PASSWORD`, so run it
once and then change the password inside the site.

## Step 5: Check it works

1. Open the deployment URL and sign in as `admin@electromart.com`.
2. Admin -> Products -> add a product with an image, then check the image shows
   on the storefront. That proves image storage works.
3. Register a second account and place a test order, then mark it as Processing
   in Admin -> Orders.
4. Change the admin password in Admin -> Customers -> Edit.

## What is still different from the alwaysdata site

- **Razorpay** is off until you paste your test keys into Vercel. The current
  live site has this option; without keys the new site shows Cash on Delivery only.
- **The bill email built on 15 December is not in this code.** The GitHub
  repository was last pushed on 1 December, so the bill email work is not here.
  Send the latest project zip if you want that on Vercel too.
- The address is the root of the domain (`your-project.vercel.app`), not `/mern/`.

## If something breaks

| Symptom | Cause |
| --- | --- |
| "The database is not reachable" | `MONGO_URI` is wrong, or the Atlas allowlist does not include `0.0.0.0/0` |
| Sign-in works but everything 401s | `JWT_SECRET` was changed after the token was issued. Log in again |
| Product image is broken | The product still points at an old `/uploads/...` file. Re-upload it in Admin -> Products |
| Upload fails with 413 | Image is over 4 MB |
| 504 on first request after a while | Atlas free cluster was idle. Reload once |
| `/api/...` returns 404 on Vercel | In `vercel.json`, change the first rewrite destination from `/api` to `/api/index.js` |
