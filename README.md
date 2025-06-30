# Academia Backend

Backend for Academia, a database of various professors in and around the world. The goal of academia is to help ease the process of finding research internships

## Tech Stack

- NodeJS
- ExpressJS
- MongoDB
- Swagger
- Typesense

## Local Setup

### Install the node modules

`npm i`

### Create .env from the .env.example and fill the necessary details

`cp .env.example .env`

### Start the Server

`npm run dev`

## Note:

To access the swagger documentation, set NODE_ENV=DEV and check localhost:{PORT}/api-docs in your browser

## Docker Setup

### Give permission to the keyfile script and execute
```
chmod +x keyfile.sh
./keyfile.sh
```

### Start Docker 
`docker compose up`

### Run Crawlers
`
docker exec -it academia-backend-server-1 bash
node crawlers/{COLLEGE-NAME}/{DEPARTMENT}.js
`