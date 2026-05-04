# Stage 1: Build React
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2: Nginx avec filesystem read-only
FROM nginx:1.27-alpine
RUN chown -R nginx:nginx /var/cache/nginx /var/run /usr/share/nginx/html
COPY --from=builder --chown=nginx:nginx /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
USER nginx
EXPOSE 3000
CMD ["nginx", "-g", "daemon off;"]
