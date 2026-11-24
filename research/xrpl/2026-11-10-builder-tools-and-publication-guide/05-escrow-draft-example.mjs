// Unsigned XRP escrow draft only. This module neither connects nor signs.
export function buildXrpEscrowDraft(input, validateClassicAddress) {
  if (typeof validateClassicAddress !== 'function') {
    throw new Error('An explicit address-validator adapter is required');
  }
  for (const value of [input.account, input.destination]) {
    if (!validateClassicAddress(value)) throw new Error('Invalid classic address');
  }
  if (typeof input.amountDrops !== 'string' ||
      !/^[1-9][0-9]*$/.test(input.amountDrops)) {
    throw new Error('amountDrops must be a positive integer string');
  }
  for (const key of ['validatedCloseTime', 'finishAfter', 'cancelAfter']) {
    if (!Number.isSafeInteger(input[key]) || input[key] < 0 || input[key] > 0xffffffff) {
      throw new Error(`Invalid Ripple-epoch time: ${key}`);
    }
  }
  if (!(input.validatedCloseTime < input.finishAfter &&
        input.finishAfter < input.cancelAfter)) {
    throw new Error('Require validated close time < finish < cancel');
  }
  return {
    TransactionType: 'EscrowCreate', Account: input.account,
    Destination: input.destination, Amount: input.amountDrops,
    FinishAfter: input.finishAfter, CancelAfter: input.cancelAfter
  };
}
