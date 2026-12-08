FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_AUTH_API_URL=http://localhost:3003
ARG VITE_EMPLOYEE_API_URL=http://localhost:3001
ARG VITE_ATTENDANCE_API_URL=http://localhost:3002
RUN npm run build
FROM nginx:1.28-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
