import type {
  Prisma,
  PrismaClient,
} from "../../../generated/prisma/client.js";

import type { TransactionContext } from "../../shared/database/transaction.interface.js";

import { prisma } from "./prisma-client.js";

type DatabaseClient = PrismaClient | Prisma.TransactionClient;

export abstract class BaseRepository {
  protected constructor(
    protected readonly database: PrismaClient = prisma,
  ) {}

  protected execute<T>(
    operation: (client: DatabaseClient) => Promise<T>,
    transaction?: TransactionContext,
  ): Promise<T> {
    const client = transaction
      ? (transaction as unknown as Prisma.TransactionClient)
      : this.database;

    return operation(client);
  }
}