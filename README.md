# E-CommerceWebsite
 A mobile responsive sample of E-Commerce Website using HTML, CSS, JavaScript and API's
 
 
 
### Home page
![1](https://user-images.githubusercontent.com/17312616/65086776-b1beb080-d9d0-11e9-9983-143d61ed8fdc.png)



### Content Description page
![2](https://user-images.githubusercontent.com/17312616/65086777-b1beb080-d9d0-11e9-9e2b-af3b7210bdf3.png)



### Ordered List page
![3](https://user-images.githubusercontent.com/17312616/65086778-b2574700-d9d0-11e9-9377-8e4886f582a8.png)



### Order confirm page
![4](https://user-images.githubusercontent.com/17312616/65086779-b2efdd80-d9d0-11e9-95d5-4b1a48eafe04.png)
# Rare Rabbit

Premium men's fashion storefront built with React and a local Node.js commerce backend.

## Run the application

Requires Node.js 18 or newer:

```bash
npm start
```

This builds the React frontend and starts the backend and static web server. Open `http://localhost:3000/index.html`. The existing storefront, cart, checkout, orders, profile, sign-in, and merchant console URLs are still supported. The backend persists products and orders in `data/store.json`.

For frontend development with Vite, run the API server in one terminal and the frontend in another:

```bash
npm run api
npm run dev
```

Open the Vite URL printed in the second terminal. API requests are proxied to the local backend.

Merchant console: `http://localhost:3000/admin.html`.

Authentication: `http://localhost:3000/auth.html`. Email/password accounts use salted scrypt hashes. To enable verified Google sign-in and automatic Google email/profile filling, set the same OAuth web client ID in `GOOGLE_CLIENT_ID` before starting the server. Configure the OAuth origin as `http://localhost:3000` in Google Cloud Console.

The development admin token is `dev-admin-token`; set `RARE_RABBIT_ADMIN_TOKEN` before starting the server for a different token.

## API capabilities

- `GET /api/products` and `GET /api/products/:id`
- `GET /api/recommendations?category=...`
- `POST /api/orders` with server-side stock and total validation
- `GET /api/orders` and `GET /api/orders/:id` for history and tracking
- Admin-only inventory updates with `PATCH /api/products/:id`
- Admin-only shipment updates with `PATCH /api/orders/:id`
- `POST /api/auth/signup`, `POST /api/auth/login`, and verified `POST /api/auth/google`

The current checkout supports UPI and Cash on Delivery. A live payment gateway still requires provider credentials and webhook verification; no card or UPI secrets are stored by this demo backend.
