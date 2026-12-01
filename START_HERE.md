# Run Stillhouse on your phone

The project has a React Native Expo app and an Express/MongoDB API. Start both from VS Code on the same computer.

## Before you start

- Install Node.js 22 or newer.
- Create a free MongoDB Atlas database (steps below). MongoDB is the online place where the app saves room and booking information.
- For room photo uploads, create a Cloudinary account. This part is optional; demo rooms already have hosted images.
- Install Expo Go on your phone.

## 1. Create the database (one time)

1. Open [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and create a free account or sign in.
2. Create a project, then create a free database deployment. Choose the free option if asked about a plan.
3. In the deployment's **Security / Network Access** page, add your current IP address. For a quick first setup, Atlas may offer **Allow access from anywhere** (`0.0.0.0/0`); this is convenient for a demo, but restrict it to your IP afterward.
4. In **Security / Database Access**, create a database user and password. This is separate from your Atlas sign-in. Save the database username and password somewhere private.
5. Click **Connect** on the deployment, choose **Drivers**, and copy the connection string. It looks like `mongodb+srv://...`.

MongoDB's official guide has screenshots and current button names: [Deploy a free cluster](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/) and [connect to a deployment](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/).

## 2. Configure and start the API

In VS Code, open a terminal in E:\WMT\api and run:

    Copy-Item .env.example .env
    npm install

Open api/.env and set:

- MONGODB_URI to the Atlas connection string you copied. Replace `<db_password>` with your database user's password, and add `/hotel_reservation` before any `?` query string. If your password has special characters such as `@`, URL-encode them.
- JWT_SECRET to a random secret with at least 32 characters.
- ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD to create your staff login. Use a password from 12 to 72 bytes.
- CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET if you want image uploads.

Seed the sample rooms and optional admin account, then start the API:

    npm run seed:demo
    npm run dev

The API should respond at http://localhost:4000/api/v1/health.

## 3. Point the phone app at your computer

Find the computer's Wi-Fi IPv4 address by running ipconfig in a terminal. It usually looks like 192.168.x.x.

Open a second VS Code terminal in E:\WMT\mobile:

    Copy-Item .env.example .env

Edit mobile/.env and set EXPO_PUBLIC_API_URL to:

    http://YOUR-COMPUTER-IP:4000/api/v1

For example, use http://192.168.1.25:4000/api/v1. Do not use localhost in the phone's API URL. Keep the phone and computer on the same Wi-Fi network.

Then start Expo:

    npm install
    npm start

Scan the QR code with Expo Go. If Windows Firewall asks whether Node.js can communicate on a network, allow it on your private network.

## 4. Try the app

- Create a guest account in Stillhouse.
- Use the admin email and password from api/.env to sign in as staff.
- Guests can browse rooms, request dates, review reservations, and cancel future stays.
- Staff can create/edit/deactivate rooms and approve or reject reservation requests.

## If the app cannot connect

- Confirm the API terminal is still running and the health URL responds on the computer.
- Confirm MONGODB_URI is valid and the database accepts network connections.
- Recheck the phone's API URL; it must use the computer's current Wi-Fi IP.
- Keep both devices on the same Wi-Fi and allow Node.js through Windows Firewall on the private network.

See README.md for architecture and api/README.md for the API reference. Lint and TypeScript checks pass. A MongoDB connection is needed for live room and reservation data.
