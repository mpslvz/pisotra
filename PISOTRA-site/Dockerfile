FROM node:24-alpine
WORKDIR /app
COPY *.html *.css *.js *.webp ./public/
COPY fotos/ ./public/fotos/
COPY server.mjs ./
EXPOSE 80
CMD ["node", "server.mjs"]
