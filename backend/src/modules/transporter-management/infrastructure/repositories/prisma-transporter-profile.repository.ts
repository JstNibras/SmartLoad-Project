import { BaseRepository } from "../../../../infrastructure/persistence/base.repository.js";
import type { TransporterProfileCreator } from "../../../../shared/contracts/registration.contracts.js";
import type { TransactionContext } from "../../../../shared/database/transaction.interface.js";

export class PrismaTransporterProfileRepository
  extends BaseRepository
  implements TransporterProfileCreator
{
  constructor() {
    super();
  }

  async create(
    input: { transporterId: bigint },
    transaction: TransactionContext,
  ): Promise<void> {
    await this.execute(
      (client) =>
        client.transporterProfiles.create({
          data: {
            transporter_id: input.transporterId,
          },
        }),
      transaction,
    );
  }
}
