# Place this file at: frontend/Dockerfile
# Note: this app calls the backend at a hardcoded http://localhost:8001 in the code,
# so no build-time args are needed. The backend container must publish port 8001.

FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
