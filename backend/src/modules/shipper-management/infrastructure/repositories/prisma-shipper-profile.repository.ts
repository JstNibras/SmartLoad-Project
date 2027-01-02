import { BaseRepository } from "../../../../infrastructure/persistence/base.repository.js";
import type { ShipperProfileCreator } from "../../../../shared/contracts/registration.contracts.js";
import type { TransactionContext } from "../../../../shared/database/transaction.interface.js";

export class PrismaShipperProfileRepository
  extends BaseRepository
  implements ShipperProfileCreator
{
  constructor() {
    super();
  }

  async create(
    input: { shipperId: bigint; businessName: string },
    transaction: TransactionContext,
  ): Promise<void> {
    await this.execute(
      (client) =>
        client.shipperProfiles.create({
          data: {
            shipper_id: input.shipperId,
            business_name: input.businessName,
          },
        }),
      transaction,
    );
  }
}
