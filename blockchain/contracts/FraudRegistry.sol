
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract FraudRegistry {

    address public owner;

    uint256 public scanCount;

    struct ScanRecord {
        bytes32 inputHash;
        string scanType;
        string verdict;
        uint8 riskScore;
        uint256 timestamp;
    }

    mapping(uint256 => ScanRecord) public records;

    event ScanRecorded(
        uint256 indexed scanId,
        bytes32 inputHash,
        string scanType,
        string verdict,
        uint8 riskScore,
        uint256 timestamp
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function recordScan(
        bytes32 _inputHash,
        string memory _scanType,
        string memory _verdict,
        uint8 _riskScore
    ) public onlyOwner {
        require(_riskScore <= 100, "Invalid risk score");

        scanCount++;

        records[scanCount] = ScanRecord({
            inputHash: _inputHash,
            scanType: _scanType,
            verdict: _verdict,
            riskScore: _riskScore,
            timestamp: block.timestamp
        });

        emit ScanRecorded(
            scanCount,
            _inputHash,
            _scanType,
            _verdict,
            _riskScore,
            block.timestamp
        );
    }

    function getScan(uint256 _scanId)
        public
        view
        returns (ScanRecord memory)
    {
        require(_scanId > 0 && _scanId <= scanCount, "Scan not found");
        return records[_scanId];
    }
}
