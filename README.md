# ekas.bot

This project consists of two main parts:

## 1. scrappedjson
Scripts and data for cleaning and processing Instagram chat data.

- **clean.js**: Cleans raw JSON chat files.
- **copy_cleaned_to_public.js**: Copies cleaned data to the webapp's public directory.
- **script.js**: Additional data processing script.
- **data/**: Contains raw Instagram chat JSON files.
- **cleaned/**: Contains cleaned versions of the chat data.
- **merged_cleaned.json**: Merged cleaned data file.

## 2. webapp
A Next.js web application for visualizing and interacting with the processed chat data.

- **app/**: Main application code, including API routes and pages.
- **lib/**: Utility functions for data loading and classification.
- **public/**: Static assets (SVGs, icons).
- **server/**: Server-side utilities.

### Key Files
- **package.json**: Project dependencies and scripts.
- **next.config.ts**: Next.js configuration.
- **tsconfig.json**: TypeScript configuration.
- **README.md**: Project documentation (this file).

## Getting Started

### Requirements
- Node.js (v18+ recommended)
- npm or yarn

### Setup
1. Install dependencies:
   ```sh
   npm install
   ```
2. Run the webapp:
   ```sh
   npm run dev
   ```
3. Access the app at `http://localhost:3000`

### Data Processing
- Place raw Instagram chat JSON files in `scrappedjson/data/`.
- Run `clean.js` to clean the data and output to `scrappedjson/cleaned/`.
- Use `copy_cleaned_to_public.js` to copy cleaned data to the webapp's public directory.

## Folder Structure
```
scrappedjson/
  clean.js
  copy_cleaned_to_public.js
  script.js
  data/
  cleaned/
  merged_cleaned.json
webapp/
  app/
  lib/
  public/
  server/
  package.json
  ...
```

## License
Specify your license here.

## Author
- ekas-7
