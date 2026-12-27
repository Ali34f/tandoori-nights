FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy application code
COPY . .

# Expose client port
EXPOSE 3000

# Start the React dev server
CMD ["npm", "start"]
 