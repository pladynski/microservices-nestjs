# Microservices with NestJS and RabbitMQ

This repository contains an example of building microservices using NestJS, RabbitMQ, and integrating multiple databases such as MySQL and MongoDB.

## Prerequisites

- Node.js
- Docker & Docker Compose

## Installation

1. Clone the repo

   ```sh
   git clone https://github.com/wardvisual/microservices-nestjs.git
   ```

2. Start the databases and RabbitMQ

   ```sh
   docker-compose up -d
   ```

3. Install the dependencies

   ```sh
   cd admin && npm install
   ```

   ```sh
   cd user && npm install
   ```

4. Create `.env` file in `admin` directory

   ```env
   MYSQL_DB_PORT=3307
   MYSQL_DB_USERNAME=root
   MYSQL_DB_PASSWORD=password
   MYSQL_DB_NAME=mn_admin_db
   AMQP_URL=amqp://guest:guest@localhost:5672
   ```

5. Create `.env` file in `user` directory

   ```env
   MONGO_URI=mongodb://root:password@localhost:3308/admin
   AMQP_URL=amqp://guest:guest@localhost:5672
   ```

## Running the Application

1. Start the admin service (runs on port 8000)

   ```sh
   cd admin && npm run start:dev
   ```

2. Start the user service (runs on port 8001)

   ```sh
   cd user && npm run start:dev
   ```

3. Start the user message listener

   ```sh
   cd user && npm run listen
   ```

## Architecture

- **Admin Service**: REST API connected to MySQL database. Emits events to RabbitMQ when products are created, updated, or deleted.
- **User Service**: REST API connected to MongoDB. Listens for events from RabbitMQ and syncs product data.
- **RabbitMQ**: Message broker for communication between services using `user_queue`.

## API Endpoints

### Admin Service (http://localhost:8000/api)

| Method | Endpoint           | Description       |
| ------ | ------------------ | ----------------- |
| GET    | /products          | Get all products  |
| GET    | /products/:id      | Get product by id |
| POST   | /products          | Create a product  |
| PATCH  | /products/:id      | Update a product  |
| DELETE | /products/:id      | Delete a product  |
| PATCH  | /products/:id/like | Like a product    |

### User Service (http://localhost:8001/api)

| Method | Endpoint           | Description      |
| ------ | ------------------ | ---------------- |
| GET    | /products          | Get all products |
| PATCH  | /products/:id/like | Like a product   |

## Docker Services

| Service  | Port  | Description    |
| -------- | ----- | -------------- |
| MySQL    | 3307  | Admin database |
| MongoDB  | 3308  | User database  |
| RabbitMQ | 5672  | Message broker |
| RabbitMQ | 15672 | Management UI  |

## Graftcode version (same RabbitMQ, same queue)

This fork shows the existing admin → RabbitMQ (`user_queue`) → user flow done with [Graftcode](https://graftcode.com). RabbitMQ, `user_queue` and the `USER_SERVICE` client config stay as they are. Graftcode is free to use without an account. Only the Enterprise edition is paid.

- **Consumer:** [Graftcode Gateway](https://github.com/grft-dev/graftcode-gateway/releases) (`gg`) hosts `user/graft/index.js` in place of the `listener.ts` microservice (`npm run listen:graft` in `user/`). Its official [RabbitMQ plugin](https://github.com/grft-dev/graftcode-extensions/releases) consumes `user_queue` and calls `ProductEvents.productCreated` / `productUpdated`, which run the unchanged `ProductController` event handlers.
- **Producer:** the admin `ProductController` calls those methods through the graft that `gg` generated (`@graft/npm-nestjs-user-service`) instead of `client.emit(...)`. `GraftConfig.setConfig(...)` points the graft at `AMQP_URL` and `user_queue`, so each call is a RabbitMQ message (request/reply, not awaited by the HTTP handler, like `emit`). `client.connect()` still declares `user_queue`. The user service has no `product_deleted` handler (upstream dropped that event), so there is no call for it.

Run it (MySQL, MongoDB and RabbitMQ as above):

1. Put `libRabbitmqPlugin.so` from `rabbitmq-linux-x86_64.tar.gz` (graftcode-extensions release) in `admin/` and `user/`.
2. In `user/`, run `npm run listen:graft`. `gg` prints the `npm install --registry ... @graft/npm-nestjs-user-service@1.0.0` command; run it in `admin/`.
3. Start admin with `LD_LIBRARY_PATH=$PWD npm run start` (in `admin/`) and the user API as usual.

Messages wait in `user_queue` when the consumer is down and are handled once it comes back. Diff vs upstream `5fa638f` (`git diff --numstat`): code 2 files +35/−4 (`admin/src/product/product.controller.ts` +13/−4, `user/graft/index.js` +22); all files 9 files +95/−4 (22 of them `admin/package-lock.json` for `hypertube-binaries`).

## License

Distributed under the MIT License. See `LICENSE` for more information.

## Contact

Edward Fernandez: [Wardvisual](https://wardvisual.me/)
