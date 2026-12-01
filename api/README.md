# Hotel Reservation API

Express 5 API for the Stillhouse Hotel Reservation Management System. It includes guest registration/login, JWT authentication, admin roles, room management, image uploads, reservation lifecycle, availability checks, and demo data.

The machine-readable API contract is in openapi.yaml.

## Run locally

1. Install Node.js 22 LTS or newer.
2. From this directory, run npm install.
3. Copy .env.example to .env; configure MongoDB and a private JWT secret of at least 32 characters.
4. Optionally configure Cloudinary and admin seed values.
5. Run npm run seed:demo to create five sample rooms and, when configured, the first admin.
6. Run npm run dev.
7. Open http://localhost:4000/api/v1/health.

Never commit .env. The seed script only creates demo rooms when the database has no rooms and never overwrites an existing account.

## API summary

The API is rooted at /api/v1; protected routes use an Authorization: Bearer <token> header.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| POST | /auth/register | Public | Register a guest |
| POST | /auth/login | Public | Sign in |
| GET | /auth/me | Signed in | Get current account |
| GET | /rooms | Public | Search/filter rooms |
| GET | /rooms/:id | Public | Room details |
| POST | /rooms | Admin | Create room and optional image |
| PATCH | /rooms/:id | Admin | Update room |
| DELETE | /rooms/:id | Admin | Deactivate room |
| POST | /reservations | Guest | Request dates |
| GET | /reservations/mine | Guest | Guest's reservations |
| PATCH | /reservations/:id/cancel | Guest owner | Cancel a future reservation |
| GET | /reservations/admin/all | Admin | Review all reservations |
| PATCH | /reservations/admin/:id/status | Admin | Approve or reject a pending request |

Room availability treats pending and approved reservations as holds. The server validates date order, guest capacity, and overlapping date ranges. Admin room removal is soft deletion so historical records remain intact.

## Image uploads

Images are limited to JPG, PNG, and WebP up to 5 MB. Set the three Cloudinary values in .env to enable upload; room records can also use an externally hosted imageUrl.

## Deployment

Deploy this folder as a Node service and set all required secrets in the host's environment settings. Use MongoDB Atlas, a long random JWT_SECRET, an explicit CLIENT_ORIGIN, and Cloudinary for persistent room images. Run the seed script once against the deployed database to create initial rooms/admin. The health route is /api/v1/health.
