# Stillhouse

A mobile hotel reservation experience built with React Native, Express, and MongoDB. Guests can browse rooms, request dates, and manage their stays. Hotel staff can manage room listings and reservation decisions.

## What it demonstrates

- React Native mobile experience with guest and administrator views
- REST API with JWT authentication and role-based access
- Password hashing, server-side validation, and structured errors
- Room CRUD, soft deactivation, photo uploads, and availability checks
- Reservation requests, date-overlap protection, cancellations, and staff decisions
- MongoDB persistence and environment-based configuration
- A responsive Expo experience tested on an Android device

## Run locally

### 1. Start the API

Open a terminal in the api folder:

1. Copy .env.example to .env.
2. Set MONGODB_URI and a random JWT_SECRET with at least 32 characters.
3. Optional: set ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, and Cloudinary values.
4. Run npm install.
5. Run npm run seed:demo once to add sample rooms and the optional admin.
6. Run npm run dev.

The API health endpoint is http://localhost:4000/api/v1/health. API details are in api/README.md.

### 2. Start the mobile app

Open a second terminal in the mobile folder:

1. Copy .env.example to .env.
2. Set EXPO_PUBLIC_API_URL to the API address plus /api/v1.
3. Run npm install.
4. Run npm start, then open the QR code with Expo Go or start an emulator.

If you use Expo Go on a physical phone, set the API URL to your computer's local network IP instead of localhost, and make sure both devices share the same network.

## Demo accounts

The seed script creates an admin only when the ADMIN_* environment variables are set and no account with that email exists. Create a guest account through the app.

## Configuration

| Variable | Used by | Purpose |
| --- | --- | --- |
| MONGODB_URI | API | MongoDB connection string |
| JWT_SECRET | API | Signs user session tokens |
| JWT_EXPIRES_IN | API | Token lifetime; defaults to 7 days |
| CLIENT_ORIGIN | API | Allowed app origins, comma separated |
| ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD | API | Optional initial admin account |
| CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET | API | Persistent room image upload |
| EXPO_PUBLIC_API_URL | Mobile | API base URL including /api/v1 |

Never commit local .env files or production credentials.

## Publish a live demo

To show a live website link in the GitHub repository's **About** section, deploy the API and web app separately:

1. Deploy the `api` folder as a Render Web Service. Set the root directory to `api`, the build command to `npm ci`, and the start command to `npm start`. Set the required environment variables from `api/.env.example` in Render's dashboard, using production secrets. Use `/api/v1/health` as the health check path.
2. Deploy the `mobile` folder as a Vercel project. Set its root directory to `mobile`. The included `vercel.json` builds the Expo web app into `dist`.
3. In Vercel project environment variables, set `EXPO_PUBLIC_API_URL` to the Render service URL followed by `/api/v1`, such as `https://your-api.onrender.com/api/v1`.
4. After deployment, add the Vercel URL to the repository's **About → Website** field on GitHub.

The API must be deployed before the website can load live room and reservation data. The free Render service can sleep when idle and take about a minute to wake up.

## Deployment notes

Deploy the api folder as a Node service, use MongoDB Atlas, configure Cloudinary for persistent photos, and set CLIENT_ORIGIN to the deployed app origin where applicable. Set EXPO_PUBLIC_API_URL to the hosted API before producing a mobile build. Keep health checks on /api/v1/health.

## Architecture

Expo React Native app with guest screens for exploring, room details, reservations, and accounts, plus an admin room/reservation interface. It calls an Express API with bearer-token authentication. The API uses controllers, auth and role middleware, Mongoose, MongoDB Atlas, and Cloudinary for photos.

