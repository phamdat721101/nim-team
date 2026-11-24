export const EIP7702_BATCH_EXECUTOR_ABI = [
  {
    "type": "receive",
    "stateMutability": "payable"
  },
  {
    "type": "function",
    "name": "AERO_UNIVERSAL_ROUTER",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "address",
        "internalType": "address"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "MORPHO_BLUE",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "address",
        "internalType": "address"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "SESSION_POLICY_TYPEHASH",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "bytes32",
        "internalType": "bytes32"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "TYPE_HASH",
    "inputs": [],
    "outputs": [
      {
        "name": "",
        "type": "bytes32",
        "internalType": "bytes32"
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "executeBatchLiquidationWithSession",
    "inputs": [
      {
        "name": "session",
        "type": "tuple",
        "internalType": "struct EIP7702BatchFlashExecutor.SessionPayload",
        "components": [
          {
            "name": "policy",
            "type": "tuple",
            "internalType": "struct EIP7702BatchFlashExecutor.SessionKeyPolicy",
            "components": [
              {
                "name": "sessionKey",
                "type": "address",
                "internalType": "address"
              },
              {
                "name": "validUntil",
                "type": "uint48",
                "internalType": "uint48"
              },
              {
                "name": "validAfter",
                "type": "uint48",
                "internalType": "uint48"
              },
              {
                "name": "maxSvrBidBps",
                "type": "uint16",
                "internalType": "uint16"
              },
              {
                "name": "maxFlashAmount",
                "type": "uint256",
                "internalType": "uint256"
              },
              {
                "name": "nonce",
                "type": "uint256",
                "internalType": "uint256"
              }
            ]
          },
          {
            "name": "policySignature",
            "type": "bytes",
            "internalType": "bytes"
          },
          {
            "name": "params",
            "type": "tuple",
            "internalType": "struct EIP7702BatchFlashExecutor.ExecutionParams",
            "components": [
              {
                "name": "flashToken",
                "type": "address",
                "internalType": "address"
              },
              {
                "name": "flashAmount",
                "type": "uint256",
                "internalType": "uint256"
              },
              {
                "name": "marketParams",
                "type": "tuple",
                "internalType": "struct IMorphoMarket.MarketParams",
                "components": [
                  {
                    "name": "loanToken",
                    "type": "address",
                    "internalType": "address"
                  },
                  {
                    "name": "collateralToken",
                    "type": "address",
                    "internalType": "address"
                  },
                  {
                    "name": "oracle",
                    "type": "address",
                    "internalType": "address"
                  },
                  {
                    "name": "irm",
                    "type": "address",
                    "internalType": "address"
                  },
                  {
                    "name": "lltv",
                    "type": "uint256",
                    "internalType": "uint256"
                  }
                ]
              },
              {
                "name": "targets",
                "type": "tuple[]",
                "internalType": "struct EIP7702BatchFlashExecutor.BatchTarget[]",
                "components": [
                  {
                    "name": "borrower",
                    "type": "address",
                    "internalType": "address"
                  },
                  {
                    "name": "repaidShares",
                    "type": "uint256",
                    "internalType": "uint256"
                  },
                  {
                    "name": "seizedAssets",
                    "type": "uint256",
                    "internalType": "uint256"
                  }
                ]
              },
              {
                "name": "swapCommands",
                "type": "bytes",
                "internalType": "bytes"
              },
              {
                "name": "swapInputs",
                "type": "bytes[]",
                "internalType": "bytes[]"
              },
              {
                "name": "builderBidWei",
                "type": "uint256",
                "internalType": "uint256"
              },
              {
                "name": "minNetProfit",
                "type": "uint256",
                "internalType": "uint256"
              }
            ]
          }
        ]
      }
    ],
    "outputs": [],
    "stateMutability": "payable"
  },
  {
    "type": "function",
    "name": "onMorphoFlashLoan",
    "inputs": [
      {
        "name": "assets",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "data",
        "type": "bytes",
        "internalType": "bytes"
      }
    ],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "event",
    "name": "EIP7702BatchLiquidationExecuted",
    "inputs": [
      {
        "name": "eoa",
        "type": "address",
        "indexed": true,
        "internalType": "address"
      },
      {
        "name": "marketId",
        "type": "bytes32",
        "indexed": true,
        "internalType": "bytes32"
      },
      {
        "name": "flashToken",
        "type": "address",
        "indexed": true,
        "internalType": "address"
      },
      {
        "name": "targetCount",
        "type": "uint256",
        "indexed": false,
        "internalType": "uint256"
      },
      {
        "name": "flashAmount",
        "type": "uint256",
        "indexed": false,
        "internalType": "uint256"
      },
      {
        "name": "netProfit",
        "type": "uint256",
        "indexed": false,
        "internalType": "uint256"
      },
      {
        "name": "builderBidWei",
        "type": "uint256",
        "indexed": false,
        "internalType": "uint256"
      }
    ],
    "anonymous": false
  },
  {
    "type": "error",
    "name": "ExceedsMaxFlashAmount",
    "inputs": []
  },
  {
    "type": "error",
    "name": "InsufficientNetProfit",
    "inputs": [
      {
        "name": "actualProfit",
        "type": "uint256",
        "internalType": "uint256"
      },
      {
        "name": "minRequired",
        "type": "uint256",
        "internalType": "uint256"
      }
    ]
  },
  {
    "type": "error",
    "name": "InvalidSessionSignature",
    "inputs": []
  },
  {
    "type": "error",
    "name": "OnlyMorphoCaller",
    "inputs": []
  },
  {
    "type": "error",
    "name": "SafeApproveFailed",
    "inputs": []
  },
  {
    "type": "error",
    "name": "SafeTransferFailed",
    "inputs": []
  },
  {
    "type": "error",
    "name": "SessionExpired",
    "inputs": []
  },
  {
    "type": "error",
    "name": "SessionNotActive",
    "inputs": []
  },
  {
    "type": "error",
    "name": "SvrBidExceedsPolicyCap",
    "inputs": []
  },
  {
    "type": "error",
    "name": "Unauthorized",
    "inputs": []
  }
] as const;
