# Mahalaxmi

An editorial storefront for women's sarees and imitation jewellery, built with Next.js App Router and React. The API is an Express and MongoDB service.

The storefront uses React Three Fiber for the floating silk hero and interactive jewellery atelier, and Framer Motion for parallax, pointer response and section reveals. The 3D scenes load on the client, and reduced-motion preferences are respected.

## Run the storefront

```sh
npm install
npm run dev
```

Next.js serves the storefront at `http://localhost:3000`. Use `npm run build` to create the production build and `npm run start` to serve it.

The storefront loads live products from the API when it is running, then falls back to the preview catalog if the API is offline. Guest cart and wishlist state persist in local storage. Sign in or register to use server-backed checkout.

## Run the API

1. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` and a long random `JWT_SECRET`.
2. Start MongoDB.
3. Run `npm install` inside `backend/`.
4. Run `npm run seed` inside `backend/` to add the example saree and jewellery products.
5. Run `npm run dev` inside `backend/`.

The API provides public product listing/detail, registration/login, profile/address/cart/wishlist endpoints, order history, payment order creation and signature verification, plus admin product/order/dashboard routes. The current browser checkout uses live catalog ids and server-calculated prices; it does not accept a client-supplied price.

### Admin setup

Create a customer account first. After verifying that account, assign its `role` to `admin` in MongoDB using a trusted database admin client. There is intentionally no public admin signup endpoint.

### Payments

Set both `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `backend/.env` to enable payment order creation. The secret is server-only. Payment verification is performed on the API with HMAC signature checks. Do not use live keys until webhook reconciliation, order fulfilment policies and a production MongoDB deployment are configured.

### Images

The example seed data references Unsplash-hosted images. Configure owned product imagery and Cloudinary before production use.
