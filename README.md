# Angular Landing Page SSR

Dự án Angular với Server-Side Rendering (SSR) được tạo bằng Angular CLI version 17.0.9.

## Yêu cầu hệ thống

- Node.js >= 18.x
- npm >= 9.x
- Angular CLI >= 17.x

## Cài đặt

```bash
# Clone repository
git clone <repository-url>
cd angular-landingpage-ssr

# Cài đặt dependencies
npm install
```

## Chạy dự án

### Development (Client-side)
```bash
npm start
# hoặc
ng serve
```
Truy cập: `http://localhost:4200`

### Development với SSR
```bash
npm run dev:ssr
```
Truy cập: `http://localhost:4200`

### Build Production
```bash
# Build client + server
npm run build:ssr

# Chạy production server
npm run serve:ssr
```

## Cấu trúc dự án

```
angular-landingpage-ssr/
├── projects/
│   └── byn-landing-page/     # Library project
├── src/                      # Main application
├── dist/                     # Build output
└── server.ts                 # SSR server
```

## Scripts có sẵn

- `npm start` - Chạy dev server
- `npm run build` - Build production
- `npm run build:ssr` - Build với SSR
- `npm run serve:ssr` - Chạy SSR server
- `npm run dev:ssr` - Development với SSR
- `npm test` - Chạy unit tests

## Deployment

### Vercel
```bash
npm run build:ssr
vercel --prod
```

### Manual Server
```bash
npm run build:ssr
node dist/server/main.js
```
