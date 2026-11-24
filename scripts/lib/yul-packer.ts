import { encodePacked, concatHex, type Hex, type Address } from 'viem';

export interface PackedCallStep {
  target: Address;
  value?: bigint;
  calldata: Hex;
}

/**
 * Encodes arbitrary contract interactions into the exact 38-byte header format
 * expected by FlashJITRelayer7702.sol:
 * Frame Format = [target: 20B][value: 16B][dataLen: 2B][calldata: dataLen B]
 */
export function packYulCallStream(steps: PackedCallStep[]): Hex {
  const encodedFrames = steps.map((step) => {
    const byteLength = (step.calldata.length - 2) / 2;
    if (byteLength > 65535) {
      throw new Error(`Calldata exceeds uint16 max length: ${byteLength}`);
    }
    return encodePacked(
      ['address', 'uint128', 'uint16', 'bytes'],
      [step.target, step.value ?? 0n, byteLength, step.calldata]
    );
  });

  return encodedFrames.length === 0 ? '0x' : concatHex(encodedFrames);
}
