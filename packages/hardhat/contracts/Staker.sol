// SPDX-License-Identifier: MIT
pragma solidity 0.8.20;

import "./ExampleExternalContract.sol";

contract Staker {
    // State variables
    ExampleExternalContract public exampleExternalContract;
    mapping(address => uint256) public balances;
    uint256 public constant threshold = 1 ether;
    uint256 public deadline;
    bool public openForWithdraw = false;
    bool public executed = false;

    // Events
    event Stake(address indexed staker, uint256 amount);
    event Executed(bool successful);
    event Withdrawn(address indexed staker, uint256 amount);

    // Modifier to require external contract not completed
    modifier notCompleted() {
        require(!exampleExternalContract.completed(), "Staking already completed");
        _;
    }

    // Constructor sets external contract address and deadline 30 seconds from deployment
    constructor(address exampleExternalContractAddress) {
        exampleExternalContract = ExampleExternalContract(exampleExternalContractAddress);
        deadline = block.timestamp + 300 seconds;
    }

    // Stake function accepts ETH value, updates balance, emits event
    // Only allowed while staking period is open (before deadline)
    function stake() public payable notCompleted {
        require(block.timestamp < deadline, "Staking period is over");
        require(msg.value > 0, "Must send ETH to stake");
        balances[msg.sender] += msg.value;
        emit Stake(msg.sender, msg.value);
    }

    // Receive function to allow ETH sent directly to contract to count as stake()
    receive() external payable {
        stake();
    }

    // Returns time left till deadline, or 0 if deadline passed
    function timeLeft() public view returns (uint256) {
        if (block.timestamp >= deadline) {
            return 0;
        }
        return deadline - block.timestamp;
    }

    // Execute function called once after deadline
    // If threshold reached: send contract balance to ExampleExternalContract.complete()
    // Else enable withdrawals by setting openForWithdraw to true
    function execute() public notCompleted {
        require(block.timestamp >= deadline, "Deadline not reached");
        require(!executed, "Already executed");
        executed = true;

        if (address(this).balance >= threshold) {
            exampleExternalContract.complete{value: address(this).balance}();
            emit Executed(true);
        } else {
            openForWithdraw = true;
            emit Executed(false);
        }
    }

    // Withdraw function to allow users to withdraw their balances if threshold not met and withdrawals are open
    function withdraw() public notCompleted {
        require(openForWithdraw, "Withdrawals not allowed");
        uint256 userBalance = balances[msg.sender];
        require(userBalance > 0, "No balance to withdraw");

        // Reset balance before transfer to prevent re-entrancy
        balances[msg.sender] = 0;

        (bool success, ) = payable(msg.sender).call{value: userBalance}("");
        require(success, "Transfer failed");

        emit Withdrawn(msg.sender, userBalance);
    }
}
