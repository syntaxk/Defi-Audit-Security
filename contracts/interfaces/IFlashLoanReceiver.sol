// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title IFlashLoanReceiver - Aave Flash Loan Callback Interface
/// @notice Must be implemented by contracts receiving flash loans from Aave
interface IFlashLoanReceiver {
    /// @notice Called by the Aave pool after transferring the flash-borrowed assets
    /// @param assets The addresses of the flash-borrowed assets
    /// @param amounts The amounts of the flash-borrowed assets
    /// @param premiums The fees to be paid for each flash-borrowed asset
    /// @param initiator The address that initiated the flash loan
    /// @param params Arbitrary data passed by the initiator
    /// @return True if the operation was successful
    function executeOperation(
        address[] calldata assets,
        uint256[] calldata amounts,
        uint256[] calldata premiums,
        address initiator,
        bytes calldata params
    ) external returns (bool);
}
