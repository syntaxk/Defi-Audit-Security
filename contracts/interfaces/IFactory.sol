// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// @title IFactory - Uniswap-style Pool Factory Interface
/// @notice Factory for creating and querying liquidity pools
interface IFactory {
    function createPool(address tokenA, address tokenB, uint24 fee) external returns (address pool);
    function getPool(address tokenA, address tokenB, uint24 fee) external view returns (address pool);
    function allPools(uint256 index) external view returns (address pool);
    function allPoolsLength() external view returns (uint256);
    function feeAmountTickSpacing(uint24 fee) external view returns (int24);
    function owner() external view returns (address);
    function enableFeeAmount(uint24 fee, int24 tickSpacing) external;
}
