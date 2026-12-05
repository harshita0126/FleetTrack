# FleetTrack frontend (React + Vite)

Customer and admin web app for the FleetTrack backend.

| Backend | URL |
|---|---|
| catalog-service | http://localhost:8081 |
| booking-service (auth + bookings) | http://localhost:8082 |

## Run

1. Start MySQL, `catalog-service` (8081) and `booking-service` (8082).
2. In this folder:
   ```bash
   npm install
   npm run dev
   ```
3. Open http://localhost:5173 (the port is fixed because both backends allow this origin in CORS).

To point at other backend URLs, edit `.env`:

```
VITE_CATALOG_URL=http://localhost:8081
VITE_BOOKING_URL=http://localhost:8082
```

## Screens

| Route | Who | What |
|---|---|---|
| `/` | everyone | Service price list with search and vehicle-type filter |
| `/login`, `/register` | guests | Sign in / create a customer account |
| `/book/:serviceId` | customer | Booking form (vehicle number, model, date, slot) |
| `/my-bookings` | customer | Job cards with status badges and a progress rail; refreshes every 10 s |
| `/admin` | admin | Tab 1: add / edit / delete packages. Tab 2: all bookings + status dropdown |

Default admin (from booking-service): `admin@fleettrack.com` / `Admin@123`

## Demo flow for the viva

1. Register a customer in one browser window and book a service.
2. In a second window (or a private window) log in as admin and open **Customer bookings**.
3. Change the status to **In progress**, then **Completed**.
4. Watch the customer's **My bookings** page update on its own.

## Notes

- The JWT is kept in `localStorage` (`fleettrack_auth`) and sent as `Authorization: Bearer ...` to both services.
- Route protection in the UI is only a convenience. The backend is what enforces who may do what.
- An expired or invalid token on a protected call logs the user out and returns to `/login`.
