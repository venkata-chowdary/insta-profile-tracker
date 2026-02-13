# Insta Page Visit Tracker

Minimal Next.js app that logs visitor metadata to Google Sheets.

## Setup

1. Install dependencies:
   `npm install`
2. Create `.env.local` from `.env.example` and fill in values.
3. Run dev server:
   `npm run dev`

## API

POST `/api/collect` with JSON body:

```
{
  "userAgent": "...",
  "platform": "...",
  "screen": "1920x1080",
  "timezone": "America/New_York",
  "language": "en-US",
  "referrer": "https://...",
  "sessionId": "..."
}
```

The server derives IP and GeoIP and appends a row to the sheet.
