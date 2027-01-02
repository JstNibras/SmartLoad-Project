declare const transactionBrand: unique symbol;

/**
 * Opaque handle to a running transaction.
 * Only infrastructure/persistence knows that it is a Prisma client.
 */
export interface TransactionContext {
  readonly [transactionBrand]: true;
}

export interface TransactionManager {
  execute<T>(
    operation: (transaction: TransactionContext) => Promise<T>,
  ): Promise<T>;
}