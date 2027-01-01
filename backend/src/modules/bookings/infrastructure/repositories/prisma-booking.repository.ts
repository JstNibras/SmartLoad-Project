import type { Prisma } from "../../../../../generated/prisma/client.js";

import { BaseRepository } from "../../../../infrastructure/persistence/base.repository.js";

export class PrismaBookingRepository extends BaseRepository {
  constructor() {
    super();
  }

  async findById(
    bookingId: bigint,
    transaction?: Prisma.TransactionClient,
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