// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title GuardianReporting
 * @dev Decentralized anonymous reporting system for harmful content
 * All report data is stored on-chain for transparency and immutability
 */
contract GuardianReporting {
    enum Status { PENDING, UNDER_REVIEW, VERIFIED, REJECTED, ESCALATED, RESOLVED }
    enum RiskLevel { LOW, MEDIUM, HIGH, CRITICAL }
    enum Priority { P4, P3, P2, P1 }

    struct Report {
        uint256 id;
        string category;
        string victimName;
        string victimContact;
        string incidentDate;
        string incidentTime;
        string platform;
        string suspectName;
        string suspectContact;
        string country;
        string matter;
        string evidenceCID;
        Status status;
        RiskLevel riskLevel;
        Priority priority;
        uint256 timestamp;
        address lastUpdatedBy;
    }

    uint256 private reportCounter;
    mapping(uint256 => Report) private reports;
    mapping(address => bool) public authorities;
    address public admin;

    event ReportSubmitted(
        uint256 indexed reportId,
        string category,
        string platform,
        string country,
        RiskLevel riskLevel,
        uint256 timestamp
    );

    event StatusUpdated(
        uint256 indexed reportId,
        Status oldStatus,
        Status newStatus,
        address indexed updatedBy,
        uint256 timestamp
    );

    event RiskLevelUpdated(
        uint256 indexed reportId,
        RiskLevel newRiskLevel,
        address indexed updatedBy
    );

    event PriorityUpdated(
        uint256 indexed reportId,
        Priority newPriority,
        address indexed updatedBy
    );

    event AuthorityAdded(address indexed authority);
    event AuthorityRemoved(address indexed authority);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }

    modifier onlyAuthority() {
        require(authorities[msg.sender] || msg.sender == admin, "Only authorities can perform this action");
        _;
    }

    constructor() {
        admin = msg.sender;
        authorities[msg.sender] = true;
    }

    /**
     * @dev Submit a new report (anonymous - anyone can call)
     * All fields stored on-chain for transparency
     */
    function submitReport(
        string memory category,
        string memory victimName,
        string memory victimContact,
        string memory incidentDate,
        string memory incidentTime,
        string memory platform,
        string memory suspectName,
        string memory suspectContact,
        string memory country,
        string memory matter,
        string memory evidenceCID,
        RiskLevel riskLevel,
        Priority priority
    ) external returns (uint256) {
        reportCounter++;
        
        reports[reportCounter] = Report({
            id: reportCounter,
            category: category,
            victimName: victimName,
            victimContact: victimContact,
            incidentDate: incidentDate,
            incidentTime: incidentTime,
            platform: platform,
            suspectName: suspectName,
            suspectContact: suspectContact,
            country: country,
            matter: matter,
            evidenceCID: evidenceCID,
            status: Status.PENDING,
            riskLevel: riskLevel,
            priority: priority,
            timestamp: block.timestamp,
            lastUpdatedBy: address(0)
        });

        emit ReportSubmitted(
            reportCounter,
            category,
            platform,
            country,
            riskLevel,
            block.timestamp
        );

        return reportCounter;
    }

    /**
     * @dev Update report status (authorities only)
     */
    function updateStatus(
        uint256 reportId,
        Status newStatus,
        string memory note
    ) external onlyAuthority {
        require(reportId > 0 && reportId <= reportCounter, "Invalid report ID");
        
        Report storage report = reports[reportId];
        Status oldStatus = report.status;
        
        report.status = newStatus;
        report.lastUpdatedBy = msg.sender;

        emit StatusUpdated(reportId, oldStatus, newStatus, msg.sender, block.timestamp);
    }

    /**
     * @dev Update risk level (authorities only)
     */
    function updateRiskLevel(uint256 reportId, RiskLevel newRiskLevel) external onlyAuthority {
        require(reportId > 0 && reportId <= reportCounter, "Invalid report ID");
        
        reports[reportId].riskLevel = newRiskLevel;
        reports[reportId].lastUpdatedBy = msg.sender;

        emit RiskLevelUpdated(reportId, newRiskLevel, msg.sender);
    }

    /**
     * @dev Update priority (authorities only)
     */
    function updatePriority(uint256 reportId, Priority newPriority) external onlyAuthority {
        require(reportId > 0 && reportId <= reportCounter, "Invalid report ID");
        
        reports[reportId].priority = newPriority;
        reports[reportId].lastUpdatedBy = msg.sender;

        emit PriorityUpdated(reportId, newPriority, msg.sender);
    }

    /**
     * @dev Get report details (public - anyone can verify)
     */
    function getReport(uint256 reportId) external view returns (Report memory) {
        require(reportId > 0 && reportId <= reportCounter, "Invalid report ID");
        return reports[reportId];
    }

    /**
     * @dev Get total report count
     */
    function getReportCount() external view returns (uint256) {
        return reportCounter;
    }

    /**
     * @dev Add authority (admin only)
     */
    function addAuthority(address authority) external onlyAdmin {
        authorities[authority] = true;
        emit AuthorityAdded(authority);
    }

    /**
     * @dev Remove authority (admin only)
     */
    function removeAuthority(address authority) external onlyAdmin {
        authorities[authority] = false;
        emit AuthorityRemoved(authority);
    }

    /**
     * @dev Check if address is authority
     */
    function isAuthority(address account) external view returns (bool) {
        return authorities[account];
    }
}
