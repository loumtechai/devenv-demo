import type { Knex } from "knex";

const config: Knex.Config = {
  client: "pg",
  connection:
    process.env.DATABASE_URL ||
    `postgres://postgres:postgres@localhost:${process.env.POSTGRES_PORT || 5432}/devenvdemo`,
  migrations: {
    directory: "./migrations",
    extension: "ts",
  },
};

export default config;
