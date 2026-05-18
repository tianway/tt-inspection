FROM node:18-alpine

WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm install --omit=dev --registry=https://registry.npmmirror.com

COPY cloudfunctions ./cloudfunctions
COPY shared ./shared
COPY wxcloudrun ./wxcloudrun

EXPOSE 8080
CMD ["npm", "start"]
