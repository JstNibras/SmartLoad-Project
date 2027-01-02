import { BaseRepository } from "../../../../infrastructure/persistence/base.repository.js";
import type { TransactionContext } from "../../../../shared/database/transaction.interface.js";

export class PrismaBookingRepository extends BaseRepository {
  constructor() {
    super();
  }

  async findById(
    bookingId: bigint,
    transaction?: TransactionContext,
  ) {
    return this.execute(
      (client) =>
        client.bookings.findUnique({
          where: {
            booking_id: bookingId,
          },
        }),
      transaction,
    );
  }
}