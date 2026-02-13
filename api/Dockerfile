FROM node:22-alpine

WORKDIR /usr/src/app

COPY package*.json ./

RUN apk add --no-cache openssl libc6-compat
RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]
