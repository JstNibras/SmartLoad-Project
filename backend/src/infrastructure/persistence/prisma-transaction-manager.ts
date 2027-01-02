import { prisma } from "./prisma-client.js";

import type {
  TransactionContext,
  TransactionManager,
} from "../../shared/database/transaction.interface.js";

export class PrismaTransactionManager implements TransactionManager {
  async execute<T>(
    operation: (transaction: TransactionContext) => Promise<T>,
  ): Promise<T> {
    return prisma.$transaction(async (transaction) => {
      return operation(transaction as unknown as TransactionContext);
    });
  }
}