// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title StockToken
 * @dev ERC20 token representing tokenized stock shares
 */
contract StockToken is ERC20, Ownable {
    string public stockSymbol;
    string public stockName;
    
    constructor(
        string memory _stockSymbol,
        string memory _stockName,
        address _owner
    ) ERC20(_stockName, _stockSymbol) Ownable(_owner) {
        stockSymbol = _stockSymbol;
        stockName = _stockName;
    }
    
    /**
     * @dev Mint new shares (only owner/admin)
     * @param to Address to mint shares to
     * @param amount Number of shares to mint
     */
    function mintShares(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
    
    /**
     * @dev Transfer shares between addresses
     * @param to Recipient address
     * @param amount Number of shares to transfer
     */
    function transferShares(address to, uint256 amount) external returns (bool) {
        return transfer(to, amount);
    }
    
    /**
     * @dev Get balance of shares for an address
     * @param account Address to check balance for
     * @return Balance of shares
     */
    function getShareBalance(address account) external view returns (uint256) {
        return balanceOf(account);
    }
}
