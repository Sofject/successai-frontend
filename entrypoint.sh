#!/bin/sh
# entrypoint.sh

# Install dependencies if package.json or pnpm-lock.yaml has changed
if [ ! -d "node_modules" ] || [ "$package.json" -nt "node_modules" ] || [ "$pnpm-lock.yaml" -nt "node_modules" ]; then
  echo "Installing dependencies..."
  pnpm install
fi

# Start the application
exec "$@"
