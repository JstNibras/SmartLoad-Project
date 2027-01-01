export interface TransactionManager<TTransaction> {
  execute<T>(
    operation: (transaction: TTransaction) => Promise<T>,
  ): Promise<T>;
}