FROM node:lts-alpine AS builder

# Install curl for health checks (will be in final image)
RUN apk add --no-cache curl

WORKDIR /usr/src/app

# Copy package files
COPY package.json ./

# Install ALL dependencies (including dev) for building
RUN npm install

# Copy source
COPY . .

# Build TypeScript and dashboard
RUN npm run build
RUN npm run build:dashboard

# Production stage
FROM node:lts-alpine

RUN apk add --no-cache curl

WORKDIR /usr/src/app

# Copy built files and production node_modules
COPY --from=builder /usr/src/app/dist ./dist
COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/package.json ./
COPY --from=builder /usr/src/app/static ./static

# Default to running the server
CMD ["node", "dist/index.js"]
