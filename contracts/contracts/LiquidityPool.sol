// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title LiquidityPool
 * @dev Provides temporary settlement liquidity
 */
contract LiquidityPool is ReentrancyGuard, Ownable {
    mapping(address => uint256) public liquidityProviders;
    mapping(address => uint256) public borrowedAmounts;
    
    uint256 public totalLiquidity;
    uint256 public totalBorrowed;
    
    // Interest rate (basis points, e.g., 100 = 1%)
    uint256 public interestRate = 50; // 0.5%
    
    event LiquidityDeposited(address indexed provider, uint256 amount);
    event LiquidityBorrowed(address indexed borrower, uint256 amount);
    event LiquidityRepaid(address indexed borrower, uint256 amount);
    event LiquidityWithdrawn(address indexed provider, uint256 amount);
    
    /**
     * @dev Deposit liquidity to the pool
     */
    function depositLiquidity() external payable {
        require(msg.value > 0, "Amount must be greater than 0");
        
        liquidityProviders[msg.sender] += msg.value;
        totalLiquidity += msg.value;
        
        emit LiquidityDeposited(msg.sender, msg.value);
    }
    
    /**
     * @dev Borrow liquidity from the pool
     * @param amount Amount to borrow
     */
    function borrowLiquidity(uint256 amount) external nonReentrant {
        require(amount > 0, "Amount must be greater than 0");
        require(
            totalLiquidity - totalBorrowed >= amount,
            "Insufficient liquidity available"
        );
        
        borrowedAmounts[msg.sender] += amount;
        totalBorrowed += amount;
        
        (bool success, ) = payable(msg.sender).call{value: amount}("");
        require(success, "Transfer failed");
        
        emit LiquidityBorrowed(msg.sender, amount);
    }
    
    /**
     * @dev Repay borrowed liquidity
     */
    function repayLiquidity() external payable {
        uint256 borrowed = borrowedAmounts[msg.sender];
        require(borrowed > 0, "No borrowed amount");
        require(msg.value >= borrowed, "Insufficient repayment amount");
        
        uint256 interest = (borrowed * interestRate) / 10000;
        uint256 totalRepayment = borrowed + interest;
        
        require(msg.value >= totalRepayment, "Insufficient repayment including interest");
        
        borrowedAmounts[msg.sender] = 0;
        totalBorrowed -= borrowed;
        totalLiquidity += totalRepayment;
        
        // Refund excess if any
        if (msg.value > totalRepayment) {
            (bool refundSuccess, ) = payable(msg.sender).call{value: msg.value - totalRepayment}("");
            require(refundSuccess, "Refund failed");
        }
        
        emit LiquidityRepaid(msg.sender, totalRepayment);
    }
    
    /**
     * @dev Withdraw deposited liquidity
     * @param amount Amount to withdraw
     */
    function withdrawLiquidity(uint256 amount) external nonReentrant {
        require(amount > 0, "Amount must be greater than 0");
        require(
            liquidityProviders[msg.sender] >= amount,
            "Insufficient deposited liquidity"
        );
        require(
            totalLiquidity - totalBorrowed >= amount,
            "Insufficient available liquidity"
        );
        
        liquidityProviders[msg.sender] -= amount;
        totalLiquidity -= amount;
        
        (bool success, ) = payable(msg.sender).call{value: amount}("");
        require(success, "Transfer failed");
        
        emit LiquidityWithdrawn(msg.sender, amount);
    }
    
    /**
     * @dev Set interest rate (only owner)
     * @param newRate New interest rate in basis points
     */
    function setInterestRate(uint256 newRate) external onlyOwner {
        require(newRate <= 1000, "Interest rate too high"); // Max 10%
        interestRate = newRate;
    }
    
    /**
     * @dev Get available liquidity
     */
    function getAvailableLiquidity() external view returns (uint256) {
        return totalLiquidity - totalBorrowed;
    }
    
    /**
     * @dev Receive function to accept native tokens
     */
    receive() external payable {
        depositLiquidity();
    }
    
    /**
     * @dev Fallback function
     */
    fallback() external payable {}
}
