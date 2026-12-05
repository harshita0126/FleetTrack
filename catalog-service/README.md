# catalog-service (FleetTrack) - port 8081

## Run
1. Start MySQL and set username/password in `src/main/resources/application.properties`
   (database `fleettrack_catalog` is created automatically).
2. `mvn spring-boot:run`

## Endpoints
| Method | URL | Notes |
|---|---|---|
| GET | /api/services | `?includeInactive=true` to include inactive packages |
| GET | /api/services/{id} | 404 if not found |
| GET | /api/services/search?vehicleType=CAR&keyword=oil | both params optional |
| POST | /api/services | 201 + Location header |
| PUT | /api/services/{id} | full update |
| DELETE | /api/services/{id} | 204 |

## Sample POST body
```json
{
  "title": "Full Synthetic Oil Change",
  "vehicleType": "CAR",
  "description": "Engine oil + filter replacement",
  "estimatedHours": 1.5,
  "price": 2499.00,
  "active": true
}
```
