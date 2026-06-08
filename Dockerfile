# Use the official Node.js image (Debian-based) as a base
FROM node:18.20.5-slim

# Set the working directory
WORKDIR /app

# Install pnpm globally
RUN npm install -g pnpm

# Copy package files and install dependencies
COPY package.json pnpm-lock.yaml ./

RUN pnpm install

# Copy the rest of the application code
COPY . .

# Copy the entrypoint script
COPY entrypoint.sh /app/entrypoint.sh

# Make the entrypoint script executable
RUN chmod +x /app/entrypoint.sh

# Expose the port that your app runs on
EXPOSE 3000

# Use entrypoint script
ENTRYPOINT ["/bin/sh", "/app/entrypoint.sh"]

# Start the application in development mode
CMD ["pnpm", "start"]
