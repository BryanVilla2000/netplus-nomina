FROM node:24-slim

WORKDIR /app
ENV NODE_ENV=production

# Primero las dependencias, para aprovechar la caché si solo cambia el código
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

EXPOSE 4000

# Crea o actualiza las tablas, carga usuarios y feriados, y arranca la API
CMD ["sh", "-c", "npm run migrate && npm run seed && npm start"]
