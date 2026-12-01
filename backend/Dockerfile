FROM node:24-alpine
WORKDIR /app/backend
COPY package*.json ./
RUN npm install
COPY . .
CMD ["node", "index.js"]