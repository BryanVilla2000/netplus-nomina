# 1) Compila la aplicación React
FROM node:24-slim AS compilacion

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
# Dirección de la API que usará el navegador
ARG VITE_API_URL=http://localhost:4000/api
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# 2) Sirve los archivos compilados con nginx
FROM nginx:1.29-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=compilacion /app/dist /usr/share/nginx/html

EXPOSE 80
