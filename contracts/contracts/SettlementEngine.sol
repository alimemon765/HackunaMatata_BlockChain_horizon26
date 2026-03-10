// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title SettlementEngine
 * @dev Handles atomic Delivery vs Payment (DvP) settlement
 */
contract SettlementEngine is ReentrancyGuard, Ownable {
    // Native token address for cash payments (using address(0) for native ETH/MATIC)
    address public constant NATIVE_TOKEN = address(0);
    
    // Events
    event TradeSettled(
        address indexed buyer,
        address indexed seller,
        address indexed tokenAddress,
        uint256 shareAmount,
        uint256 price,
        uint256 totalPayment,
        uint256 timestamp
    );
    
    event SettlementFailed(
        address indexed buyer,
        address indexed seller,
        address indexed tokenAddress,
        string reason
    );
    
    /**
     * @dev Settle a trade atomically (DvP)
     * @param buyer Address of the buyer
     * @param seller Address of the seller
     * @param tokenAddress Address of the stock token contract
     * @param shareAmount Number of shares to transfer
     * @param price Price per share
     */
    function settleTrade(
        address buyer,
        address seller,
        address tokenAddress,
        uint256 shareAmount,
        uint256 price
    ) external payable nonReentrant {
        require(buyer != address(0), "Invalid buyer address");
        require(seller != address(0), "Invalid seller address");
        require(tokenAddress != address(0), "Invalid token address");
        require(shareAmount > 0, "Share amount must be greater than 0");
        require(price > 0, "Price must be greater than 0");
        
        IERC20 stockToken = IERC20(tokenAddress);
        uint256 totalPayment = shareAmount * price;
        
        // Verify seller has enough shares
        require(
            stockToken.balanceOf(seller) >= shareAmount,
            "Seller has insufficient shares"
        );
        
        // Verify buyer has enough payment (native token)
        require(
            address(this).balance >= totalPayment || msg.value >= totalPayment,
            "Buyer has insufficient funds"
        );
        
        // Transfer shares from seller to buyer
        require(
            stockToken.transferFrom(seller, buyer, shareAmount),
            "Share transfer failed"
        );
        
        // Transfer payment from buyer to seller
        if (msg.value >= totalPayment) {
            // Use sent value
            (bool success, ) = payable(seller).call{value: totalPayment}("");
            require(success, "Payment transfer failed");
            
            // Refund excess if any
            if (msg.value > totalPayment) {
                (bool refundSuccess, ) = payable(msg.sender).call{value: msg.value - totalPayment}("");
                require(refundSuccess, "Refund failed");
            }
        } else {
            // This would require a payment token (ERC20) - simplified for native token
            revert("Insufficient payment");
        }
        
        emit TradeSettled(
            buyer,
            seller,
            tokenAddress,
            shareAmount,
            price,
            totalPayment,
            block.timestamp
        );
    }
    
    /**
     * @dev Settle trade with ERC20 payment token
     * @param buyer Address of the buyer
     * @param seller Address of the seller
     * @param stockTokenAddress Address of the stock token contract
     * @param paymentTokenAddress Address of the payment token (e.g., USDC)
     * @param shareAmount Number of shares to transfer
     * @param price Price per share
     */
    function settleTradeWithToken(
        address buyer,
        address seller,
        address stockTokenAddress,
        address paymentTokenAddress,
        uint256 shareAmount,
        uint256 price
    ) external nonReentrant {
        require(buyer != address(0), "Invalid buyer address");
        require(seller != address(0), "Invalid seller address");
        require(stockTokenAddress != address(0), "Invalid stock token address");
        require(paymentTokenAddress != address(0), "Invalid payment token address");
        require(shareAmount > 0, "Share amount must be greater than 0");
        require(price > 0, "Price must be greater than 0");
        
        IERC20 stockToken = IERC20(stockTokenAddress);
        IERC20 paymentToken = IERC20(paymentTokenAddress);
        uint256 totalPayment = shareAmount * price;
        
        // Verify seller has enough shares
        require(
            stockToken.balanceOf(seller) >= shareAmount,
            "Seller has insufficient shares"
        );
        
        // Verify buyer has enough payment
        require(
            paymentToken.balanceOf(buyer) >= totalPayment,
            "Buyer has insufficient funds"
        );
        
        // Transfer shares from seller to buyer
        require(
            stockToken.transferFrom(seller, buyer, shareAmount),
            "Share transfer failed"
        );
        
        // Transfer payment from buyer to seller
        require(
            paymentToken.transferFrom(buyer, seller, totalPayment),
            "Payment transfer failed"
        );
        
        emit TradeSettled(
            buyer,
            seller,
            stockTokenAddress,
            shareAmount,
            price,
            totalPayment,
            block.timestamp
        );
    }
    
    /**
     * @dev Receive function to accept native tokens
     */
    receive() external payable {}
    
    /**
     * @dev Fallback function
     */
    fallback() external payable {}
}
