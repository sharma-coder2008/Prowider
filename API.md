# Prowider API reference

The API accepts and returns JSON. Examples use `http://localhost:3000`.

## Endpoint summary

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/leads` | Create an enquiry and attempt allocation |
| GET | `/api/dashboard` | Retrieve provider dashboard data |
| POST | `/api/subscribe` | Create a pending payment request |
| GET | `/api/health` | Retrieve the number of providers |

## Create an enquiry

`POST /api/leads`

### Request

~~~json
{
  "name": "Example Customer",
  "mobile": "0000000001",
  "city": "Example City",
  "serviceId": 1,
  "description": "Sample service enquiry"
}
~~~

| Field | Type | Description |
| --- | --- | --- |
| `name` | string | Customer name |
| `mobile` | string | Ten-digit mobile number |
| `city` | string | Customer city |
| `serviceId` | number | Service ID 1, 2 or 3 |
| `description` | string | Enquiry description |

### Allocated response

~~~json
{
  "id": 42,
  "status": "ALLOCATED",
  "providers": [1, 2, 3]
}
~~~

### Pending response

~~~json
{
  "id": 43,
  "status": "PENDING",
  "reason": "Mandatory provider unavailable"
}
~~~

Successful submissions return HTTP 201. Invalid input returns 400, a duplicate mobile/service combination returns 409, and database errors can return 500. Provider IDs depend on availability and rotation.

## Read the dashboard

`GET /api/dashboard`

Returns an array of providers. Each entry includes its name, service names, quota, remaining quota and assigned leads.

~~~json
[
  {
    "id": 1,
    "name": "Provider 1",
    "quota": 10,
    "remaining": 9,
    "services": "Service 1, Service 3",
    "leads": [
      {
        "id": 42,
        "name": "Example Customer",
        "mobile": "0000000001",
        "city": "Example City",
        "serviceId": 1,
        "description": "Sample service enquiry",
        "date": "2026-12-23T10:00:00.000Z"
      }
    ]
  }
]
~~~

The dashboard page fetches this endpoint every three seconds.

## Request a subscription

`POST /api/subscribe`

### Request

~~~json
{"providerId": 5}
~~~

### Response

~~~json
{
  "payment": {
    "id": 1,
    "provider_id": 5,
    "status": "PENDING"
  }
}
~~~

The endpoint returns 201 for a created request, 400 for an invalid provider ID and 404 when the provider does not exist.

## Health summary

`GET /api/health`

~~~json
{"providers": "8"}
~~~

The provider count is returned as a string by the PostgreSQL driver.

## Local test commands

Run these from the project root against a test database.

~~~powershell
node --env-file=.env.local scripts/simulate-payment.mjs PAYMENT_ID SUCCEEDED
node --env-file=.env.local scripts/retry-allocation.mjs LEAD_ID
node --env-file=.env.local scripts/process-notifications.mjs
~~~

Replace the ID placeholders with numeric IDs. The payment simulator also accepts `FAILED`. The test workspace provides command preparation controls and lead-generation buttons.