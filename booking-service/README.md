# booking-service (FleetTrack) - port 8082

Auth (JWT) + bookings. Calls catalog-service (port 8081) when a booking is created.

## Run
1. Start MySQL, set username/password in `src/main/resources/application.properties`.
2. Start `catalog-service` first (8081), then `mvn spring-boot:run` here.
3. Default admin (created on first start): `admin@fleettrack.com` / `Admin@123`

## Endpoints
| Method | URL | Who |
|---|---|---|
| POST | /api/auth/register | public (creates USER) |
| POST | /api/auth/login | public |
| POST | /api/bookings | logged-in user |
| GET | /api/bookings/user/{userId} | that user or ADMIN |
| GET | /api/bookings | ADMIN |
| PUT | /api/bookings/{id}/status | ADMIN |

Send the token as `Authorization: Bearer <token>`.

## Quick test (curl)
```bash
curl -X POST localhost:8082/api/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Riya","email":"riya@example.com","password":"secret123","phone":"9876543210"}'

curl -X POST localhost:8082/api/bookings -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"serviceId":1,"vehicleNumber":"MP04AB1234","vehicleModel":"Honda City","bookingDate":"2026-12-20","timeSlot":"10:00-12:00"}'

curl -X PUT localhost:8082/api/bookings/1/status -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ADMIN_TOKEN>" -d '{"status":"IN_PROGRESS"}'
```
