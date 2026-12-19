# Stage 1: Build the frontend application
FROM node:24-alpine AS builder

WORKDIR /app

# Copy dependency manifests
COPY package*.json ./

# Install dependencies using the lockfile
RUN npm ci

# Copy application source
COPY . .

# Build the frontend
RUN npm run build


# Stage 2: Serve the application with Nginx
FROM nginx:stable-alpine AS production

# Copy compiled frontend files
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Document the container port
EXPOSE 80

# Start Nginx in the foreground
CMD ["nginx", "-g", "daemon off;"]