# Use the official Node.js image as base
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Install dependencies
COPY package*.json ./
COPY bun.lockb ./
RUN npm install -g bun && bun install

# Copy source code
COPY . .

# Generate Prisma client
RUN bunx prisma generate

# Build the Next.js application
RUN bun run build

# Expose ports
EXPOSE 3000 5051

# Start both servers
CMD ["bun", "run", "start:all"]
