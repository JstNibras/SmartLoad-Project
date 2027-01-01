import type {
  Prisma,
  PrismaClient,
} from "../../../generated/prisma/client.js";

import { prisma } from "./prisma-client.js";

type DatabaseClient = PrismaClient | Prisma.TransactionClient;

export abstract class BaseRepository {
  protected constructor(
    protected readonly database: PrismaClient = prisma,
  ) {}

  protected execute<T>(
    operation: (client: DatabaseClient) => Promise<T>,
    transaction?: Prisma.TransactionClient,
  ): Promise<T> {
    const client = transaction ?? this.database;

    return operation(client);
  }
}