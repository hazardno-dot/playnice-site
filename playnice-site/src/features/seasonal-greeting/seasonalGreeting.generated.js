export const SEASONAL_GREETING = {
  "version": 2,
  "campaigns": [
    {
      "id": "global-voices-launch",
      "enabled": true,
      "startsAt": "2027-01-01T00:00:00+01:00",
      "endsAt": "2027-01-14T00:00:00+01:00",
      "standardMs": 10000,
      "greetingMs": 6000,
      "copy": {
        "sr": {
          "title": "Global Voices",
          "subtitle": "ISTRAŽI GLOBAL VOICES"
        },
        "en": {
          "title": "Global Voices",
          "subtitle": "EXPLORE GLOBAL VOICES"
        }
      },
      "action": "openGlobalVoices",
      "priority": 10
    },
    {
      "id": "new-year-2027",
      "enabled": true,
      "startsAt": "2026-12-31T00:00:00+01:00",
      "endsAt": "2027-01-04T00:00:00+01:00",
      "standardMs": 10000,
      "greetingMs": 6000,
      "copy": {
        "sr": {
          "title": "Srećna Nova 2027.",
          "subtitle": "VAŠ PLAYNICE"
        },
        "en": {
          "title": "Happy New Year 2027",
          "subtitle": "WITH LOVE, PLAYNICE"
        }
      },
      "priority": 10
    }
  ]
};
