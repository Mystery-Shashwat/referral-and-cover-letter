# ==========================================
# STAGE 1: Install Dependencies
# ==========================================
FROM node:20-alpine AS deps
# libc6-compat is needed by some Node modules (like native addons) in Alpine Linux
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package files to cache the npm install step
COPY package.json package-lock.json* ./

# Clean install of dependencies
RUN npm ci

# ==========================================
# STAGE 2: Build the Next.js App
# ==========================================
FROM node:20-alpine AS builder
WORKDIR /app

# Copy the downloaded node_modules from Stage 1
COPY --from=deps /app/node_modules ./node_modules
# Copy the rest of your application code
COPY . .

# Build the standalone Next.js application
RUN npm run build

# ==========================================
# STAGE 3: Production Server (The Final Image)
# ==========================================
FROM node:20-alpine AS runner
WORKDIR /app

# Set environment to production
ENV NODE_ENV=production
# Disable Next.js telemetry for privacy (optional but recommended)
ENV NEXT_TELEMETRY_DISABLED=1

# Create a non-root user for better security
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy the public folder (images, fonts, etc.)
COPY --from=builder /app/public ./public

# Copy the standalone build output and set correct permissions
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Switch to the secure non-root user
USER nextjs

# Expose port 3000
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Start the server using the compiled standalone file
CMD ["node", "server.js"]