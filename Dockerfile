# Build stage
FROM node:24-alpine AS builder
WORKDIR /app

# Copy package lists
COPY package*.json ./
COPY client/package*.json ./client/
COPY server/package*.json ./server/

# Install all dependencies (root, client, server)
RUN npm install
RUN npm install --prefix client
RUN npm install --prefix server

# Copy source code
COPY . .

# Build frontend production assets
RUN npm run build

# Run stage
FROM node:24-alpine
WORKDIR /app

# Copy built app and dependencies
COPY --from=builder /app /app

# Set environment
ENV NODE_ENV=production
ENV PORT=8080

EXPOSE 8080

# Start Express server which serves frontend & handles API requests
CMD ["npm", "start"]
