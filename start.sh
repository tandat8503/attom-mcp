#!/bin/bash

# ATTOM MCP Server Start Script

echo "🚀 Starting ATTOM MCP Server..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "❌ Error: .env file not found!"
    echo "Please create .env file with your ATTOM API key:"
    echo "ATTOM_API_KEY=your_api_key_here"
    exit 1
fi

# Check if API key is set
if ! grep -q "ATTOM_API_KEY=" .env || grep -q "ATTOM_API_KEY=your_api_key_here" .env; then
    echo "❌ Error: ATTOM_API_KEY not properly set in .env file!"
    exit 1
fi

# Build if needed
if [ ! -d "dist" ] || [ "src" -nt "dist" ]; then
    echo "🔨 Building project..."
    npm run build
fi

# Start the server
echo "✅ Starting MCP Server..."
node dist/index.js



