// SPDX-License-Identifier: MIT

pragma solidity >=0.8.25 <0.9.0;

import {
    BindingsEuint8,
    FHE,
    euint8
} from "@fhenixprotocol/cofhe-contracts/FHE.sol";

/// @dev Exercises both public entry points added for allowForDecryption:
/// the FHE overload and the euint8 binding.
contract FHEAllowForDecryptionTest {
    using BindingsEuint8 for euint8;

    bytes32 public lastHandle;

    function allowFreshDirect(uint8 value) external returns (bytes32) {
        euint8 handle = FHE.asEuint8(value);
        FHE.allowForDecryption(handle);
        lastHandle = euint8.unwrap(handle);
        return lastHandle;
    }

    function allowFreshThroughBinding(uint8 value) external returns (bytes32) {
        euint8 handle = FHE.asEuint8(value);
        handle.allowForDecryption();
        lastHandle = euint8.unwrap(handle);
        return lastHandle;
    }

    function allowExisting(bytes32 handle) external {
        FHE.allowForDecryption(euint8.wrap(handle));
    }
}
