import type { Prisma } from "../../../generated/prisma/client.js";

import { prisma } from "./prisma-client.js";

import type { TransactionManager } from "../../shared/database/transaction.interface.js";

export class PrismaTransactionManager
  implements TransactionManager<Prisma.TransactionClient>
{
  async execute<T>(
    operation: (
      transaction: Prisma.TransactionClient,
    ) => Promise<T>,
  ): Promise<T> {
    return prisma.$transaction(async (transaction) => {
      return operation(transaction);
    });
  }
}