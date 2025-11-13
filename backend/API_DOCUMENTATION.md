# iRail Backend API Documentation

## Overview
This is an enhanced railway booking system backend inspired by IRCTC, built with Node.js, Express, and MongoDB.

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require authentication via JWT token. Include the token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## API Endpoints

### Health Check
- **GET** `/health`
- **Description**: Check if server is running
- **Auth**: Not required
- **Response**:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## Authentication Routes (`/api/auth`)

### Register
- **POST** `/auth/register`
- **Description**: Register a new user
- **Auth**: Not required
- **Body**:
```json
{
  "fname": "John",
  "lname": "Doe",
  "email": "john@example.com",
  "password": "password123",
  "age": 25,
  "contacts": "1234567890"
}
```

### Login
- **POST** `/auth/login`
- **Description**: Login user
- **Auth**: Not required
- **Body**:
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

---

## Train Routes (`/api/trains`)

### Get All Trains
- **GET** `/trains`
- **Description**: Get all trains with optional filters
- **Auth**: Not required
- **Query Parameters**:
  - `source` (optional): Source station code
  - `destination` (optional): Destination station code
  - `date` (optional): Journey date (YYYY-MM-DD)
  - `class_type` (optional): Class type (1AC, 2AC, 3AC, Sleeper, General)
  - `train_type` (optional): Train type
  - `operator` (optional): Operator name
  - `limit` (optional, default: 50): Results per page
  - `page` (optional, default: 1): Page number

### Search Trains
- **GET** `/trains/search`
- **Description**: Search trains by source and destination
- **Auth**: Not required
- **Query Parameters**:
  - `source` (required): Source station code
  - `destination` (required): Destination station code
  - `date` (optional): Journey date (YYYY-MM-DD)
  - `flexible_date` (optional): Boolean for flexible date search
  - `class_type` (optional): Class type
  - `quota` (optional): Quota filter (`General`, `Tatkal`, `Ladies`, `Premium Tatkal`)

### Get Seat Availability
- **GET** `/trains/availability`
- **Description**: Get seat availability for a train
- **Auth**: Not required
- **Query Parameters**:
  - `train_id` (required): Train ID
  - `date` (required): Journey date (YYYY-MM-DD)
  - `class_type` (required): Class type
  - `source` (optional): Source station code
  - `destination` (optional): Destination station code
  - `quota` (optional): `General` (default) or `Tatkal`

### Get Train Schedule
- **GET** `/trains/:id/schedule`
- **Description**: Get detailed train schedule with optional availability snapshot
- **Auth**: Not required
- **Query Parameters**:
  - `date` (optional): Journey date (YYYY-MM-DD) to include quota-wise availability

### Get Daily Availability (per class/quota)
- **GET** `/trains/:id/daily-availability`
- **Description**: Get class-wise availability for a specific day
- **Auth**: Not required
- **Query Parameters**:
  - `date` (required): Journey date (YYYY-MM-DD)

### Get Train by ID
- **GET** `/trains/:id`
- **Description**: Get train details by ID
- **Auth**: Not required

### Create Train (Admin)
- **POST** `/trains`
- **Description**: Create a new train
- **Auth**: Required (Admin only)
- **Body**: See Train Model structure

### Update Train (Admin)
- **PUT** `/trains/:id`
- **Description**: Update train details
- **Auth**: Required (Admin only)

### Delete Train (Admin)
- **DELETE** `/trains/:id`
- **Description**: Delete a train
- **Auth**: Required (Admin only)

---

## Ticket Routes (`/api/tickets`)

### Book Ticket
- **POST** `/tickets`
- **Description**: Book a ticket
- **Auth**: Required
- **Body**:
```json
{
  "train_id": "train_id_here",
  "source": {
    "code": "NDLS",
    "name": "New Delhi"
  },
  "destination": {
    "code": "MUMBAI",
    "name": "Mumbai"
  },
  "journey_date": "2024-02-01",
  "class_type": "3AC",
  "quota": "Tatkal",
  "passengers": [
    {
      "name": "John Doe",
      "age": 25,
      "gender": "Male",
      "berth_preference": "Lower",
      "concession_type": "None"
    }
  ],
  "flexible_date": false,
  "booking_type": "Normal",
  "payment_mode": "UPI"
}
```
- **Notes**:
  - `quota` supports `General` (default), `Tatkal`, `Ladies`, `Premium Tatkal`
  - Tatkal fare is automatically calculated using class-specific multipliers

### Get My Tickets
- **GET** `/tickets/me`
- **Description**: Get user's tickets
- **Auth**: Required
- **Query Parameters**:
  - `status` (optional): Filter by booking status
  - `limit` (optional, default: 20)
  - `page` (optional, default: 1)

### Get Ticket by ID
- **GET** `/tickets/:id`
- **Description**: Get ticket details
- **Auth**: Required (Owner or Admin)

### Cancel Ticket
- **DELETE** `/tickets/:id`
- **Description**: Cancel a ticket
- **Auth**: Required (Owner only)
- **Body** (optional):
```json
{
  "cancel_all_passengers": true
}
```

---

## PNR Routes (`/api/pnr`)

### Get PNR Status
- **GET** `/pnr/:pnr`
- **Description**: Check PNR status (Public endpoint)
- **Auth**: Not required
- **Response**:
```json
{
  "success": true,
  "data": {
    "pnr": "ABC1234567",
    "train": {
      "number": "12345",
      "name": "Rajdhani Express",
      "type": "Superfast"
    },
    "journey": {
      "source": { "code": "NDLS", "name": "New Delhi" },
      "destination": { "code": "MUMBAI", "name": "Mumbai" },
      "date": "2024-02-01",
      "class": "3AC"
    },
    "booking_status": "Confirmed",
    "chart_status": "Not Prepared",
    "passengers": [...],
    "fare": {
      "total": 1500,
      "cancellation_charge": 0,
      "refund_amount": 0
    }
  }
}
```

---

## Station Routes (`/api/stations`)

### Get All Stations
- **GET** `/stations`
- **Description**: Get all stations with optional search
- **Auth**: Not required
- **Query Parameters**:
  - `search` (optional): Search by code, name, or city
  - `limit` (optional, default: 100)

### Get Station by Code
- **GET** `/stations/:code`
- **Description**: Get station details by code
- **Auth**: Not required

### Create Station (Admin)
- **POST** `/stations`
- **Description**: Create a new station
- **Auth**: Required (Admin only)

### Update Station (Admin)
- **PUT** `/stations/:id`
- **Description**: Update station details
- **Auth**: Required (Admin only)

### Delete Station (Admin)
- **DELETE** `/stations/:id`
- **Description**: Delete a station
- **Auth**: Required (Admin only)

---

## Payment Routes (`/api/payments`)

### Get My Payments
- **GET** `/payments/me`
- **Description**: Get user's payment history
- **Auth**: Required

### Get All Payments (Admin)
- **GET** `/payments`
- **Description**: Get all payments
- **Auth**: Required (Admin only)
- **Query Parameters**:
  - `status` (optional): Filter by payment status
  - `limit` (optional, default: 50)
  - `page` (optional, default: 1)

### Get Payment by ID
- **GET** `/payments/:id`
- **Description**: Get payment details
- **Auth**: Required (Owner or Admin)

### Delete Payment (Admin)
- **DELETE** `/payments/:id`
- **Description**: Delete payment record
- **Auth**: Required (Admin only)

---

## Alert Routes (`/api/alerts`)

### Get Active Alerts
- **GET** `/alerts`
- **Description**: Get active alerts (Public)
- **Auth**: Not required
- **Query Parameters**:
  - `target_audience` (optional): Filter by audience type

### Get All Alerts (Admin)
- **GET** `/alerts/all`
- **Description**: Get all alerts
- **Auth**: Required (Admin only)

### Create Alert (Admin)
- **POST** `/alerts`
- **Description**: Create a new alert
- **Auth**: Required (Admin only)

### Update Alert (Admin)
- **PUT** `/alerts/:id`
- **Description**: Update alert
- **Auth**: Required (Admin only)

### Delete Alert (Admin)
- **DELETE** `/alerts/:id`
- **Description**: Delete alert
- **Auth**: Required (Admin only)

---

## Admin Routes (`/api/admin`)

### Get Overview
- **GET** `/admin/overview`
- **Description**: Get admin dashboard overview
- **Auth**: Required (Admin only)
- **Response**: Includes statistics, revenue, booking breakdowns, etc.

### Get Analytics
- **GET** `/admin/analytics`
- **Description**: Get detailed analytics
- **Auth**: Required (Admin only)
- **Query Parameters**:
  - `startDate` (optional): Start date for analytics
  - `endDate` (optional): End date for analytics

---

## Data Models

### Train Model
```javascript
{
  train_number: String (unique),
  train_name: String,
  source_station: { code: String, name: String },
  destination_station: { code: String, name: String },
  route_stations: [{
    station_code: String,
    station_name: String,
    arrival_time: String,
    departure_time: String,
    halt_duration: Number,
    distance_from_source: Number,
    day: Number
  }],
  classes: {
    "1AC": { total_seats, available_seats, fare, tatkal_seats, tatkal_fare_multiplier, waitlist_seats, rac_seats },
    "2AC": {...},
    "3AC": {...},
    "Sleeper": {...},
    "General": {...}
  },
  operator: String,
  train_type: String (enum),
  running_days: {
    monday: Boolean,
    tuesday: Boolean,
    // ... other days
  },
  is_active: Boolean,
  total_distance: Number,
  duration: String
}
```

### Ticket Model
```javascript
{
  pnr: String (unique, 10 chars),
  cust_id: ObjectId (ref: Customer),
  train_id: ObjectId (ref: Train),
  train_number: String,
  train_name: String,
  source: { code: String, name: String },
  destination: { code: String, name: String },
  journey_date: Date,
  class_type: String,
  passengers: [{
    name: String,
    age: Number,
    gender: String,
    berth_preference: String,
    seat_number: String,
    berth_type: String,
    concession_type: String,
    concession_percentage: Number
  }],
  total_fare: Number,
  booking_status: String (enum),
  chart_status: String,
  flexible_date: Boolean,
  booking_type: String,
  cancellation_status: {
    is_cancelled: Boolean,
    cancelled_at: Date,
    cancellation_charge: Number,
    refund_amount: Number
  }
}
```

---

## Error Responses

All errors follow this format:
```json
{
  "success": false,
  "message": "Error message here"
}
```

Common HTTP Status Codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request (Validation error)
- `401`: Unauthorized (Authentication required)
- `403`: Forbidden (Insufficient permissions)
- `404`: Not Found
- `500`: Internal Server Error

---

## Features Implemented

✅ Train search with source/destination filtering
✅ Flexible date search option
✅ PNR status check (public endpoint)
✅ Seat availability and charts
✅ Multiple passenger booking
✅ Waitlist and RAC support
✅ Tatkal quota fares & availability
✅ Concession system (PWD, Senior Citizen, etc.)
✅ Cancellation with refund calculation
✅ Station management
✅ Alerts/Notifications system
✅ Enhanced admin dashboard with analytics
✅ Comprehensive error handling
✅ Input validation
✅ Booking status tracking (Confirmed/RAC/Waitlist)
✅ Payment tracking with refunds
✅ Route-based train search
✅ Running days validation

---

## Notes

- All dates should be in ISO format (YYYY-MM-DD)
- Station codes should be uppercase
- PNR is 10 characters (3 letters + 7 alphanumeric)
- Maximum 6 passengers per booking
- Cancellation charges are calculated based on hours before journey
- Train availability is checked against running days

