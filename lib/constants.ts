// UI Constants
export const UI_CONSTANTS = {
  // Textarea rows
  TEXTAREA_ROWS: {
    SMALL: 3,
    MEDIUM: 5,
    LARGE: 10,
  },

  // Rating system
  RATING: {
    MIN: 1,
    MAX: 5,
  },

  // Pagination
  DEFAULT_PAGE_SIZE: 20,

  // Search debounce
  SEARCH_DEBOUNCE_MS: 300,

  // Animation durations (ms)
  ANIMATION: {
    FAST: 150,
    MEDIUM: 300,
    SLOW: 500,
  },

  // Keyboard shortcuts
  SHORTCUTS: {
    CLOSE_DIALOG: 'Escape',
    SAVE: 'mod+s', // Cmd+S on Mac, Ctrl+S on Windows
    SEARCH: 'mod+k',
  },
} as const;

// LocalStorage keys
export const STORAGE_KEYS = {
  APP_DATA: 'happyturtle_app_data',
} as const;

// Date formats
export const DATE_FORMATS = {
  FULL: 'PPP', // January 1, 2024
  SHORT: 'PP', // Jan 1, 2024
  NUMERIC: 'yyyy-MM-dd',
  TIME: 'p', // 5:00 PM
  DATETIME: 'PPp', // Jan 1, 2024, 5:00 PM
} as const;
