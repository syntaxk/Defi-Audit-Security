// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title IVault - Yearn-style Yield Vault Interface
/// @notice Automated yield aggregation vault interface
interface IVault {
    function deposit(uint256 amount) external;
    function deposit(uint256 amount, address receiver) external;
    function withdraw(uint256 shares) external returns (uint256 amount);
    function withdraw(uint256 shares, address receiver) external returns (uint256 amount);
    function totalAssets() external view returns (uint256);
    function pricePerShare() external view returns (uint256);
    function balanceOf(address account) external view returns (uint256);
    function earn() external;
    function report(int256 gain, int256 loss, uint256 _debtPayment) external returns (uint256);
    function token() external view returns (address);
    function governance() external view returns (address);
    function guardian() external view returns (address);
    function depositLimit() external view returns (uint256);
    function availableDepositLimit() external view returns (uint256);
}
