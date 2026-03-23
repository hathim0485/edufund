// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title EduFund Crowdfunding Smart Contract
 * @dev Blockchain-based crowdfunding platform for student education
 * @notice This contract manages campaigns, donations, and fund withdrawals
 * 
 * DEPLOYMENT INSTRUCTIONS:
 * 1. Install dependencies: npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
 * 2. Configure hardhat.config.js with Sepolia testnet details
 * 3. Compile: npx hardhat compile
 * 4. Deploy: npx hardhat run scripts/deploy.js --network sepolia
 * 5. Verify: npx hardhat verify --network sepolia DEPLOYED_CONTRACT_ADDRESS
 */

contract EduFundCrowdfunding {
    
    // Campaign structure
    struct Campaign {
        uint256 id;
        address payable student;
        string studentName;
        string courseName;
        string collegeName;
        string purpose;
        uint256 requiredAmount;
        uint256 raisedAmount;
        string description;
        uint256 createdAt;
        bool isActive;
        bool isCompleted;
    }
    
    // Donation structure
    struct Donation {
        uint256 campaignId;
        address donor;
        uint256 amount;
        uint256 timestamp;
    }
    
    // State variables
    uint256 public campaignCount;
    mapping(uint256 => Campaign) public campaigns;
    mapping(uint256 => Donation[]) public campaignDonations;
    mapping(address => uint256[]) public studentCampaigns;
    mapping(address => uint256) public totalDonatedByDonor;
    
    // Platform fee (1% = 100 basis points)
    uint256 public platformFee = 100; // 1%
    uint256 public constant FEE_DENOMINATOR = 10000;
    address payable public platformOwner;
    
    // Events
    event CampaignCreated(
        uint256 indexed campaignId,
        address indexed student,
        string studentName,
        uint256 requiredAmount,
        uint256 timestamp
    );
    
    event DonationReceived(
        uint256 indexed campaignId,
        address indexed donor,
        uint256 amount,
        uint256 timestamp
    );
    
    event FundsWithdrawn(
        uint256 indexed campaignId,
        address indexed student,
        uint256 amount,
        uint256 timestamp
    );
    
    event CampaignCompleted(
        uint256 indexed campaignId,
        uint256 totalRaised,
        uint256 timestamp
    );
    
    // Modifiers
    modifier onlyPlatformOwner() {
        require(msg.sender == platformOwner, "Only platform owner can call this");
        _;
    }
    
    modifier campaignExists(uint256 _campaignId) {
        require(_campaignId > 0 && _campaignId <= campaignCount, "Campaign does not exist");
        _;
    }
    
    modifier onlyCampaignStudent(uint256 _campaignId) {
        require(campaigns[_campaignId].student == msg.sender, "Only campaign owner can call this");
        _;
    }
    
    modifier campaignActive(uint256 _campaignId) {
        require(campaigns[_campaignId].isActive, "Campaign is not active");
        _;
    }
    
    // Constructor
    constructor() {
        platformOwner = payable(msg.sender);
    }
    
    /**
     * @dev Create a new fundraising campaign
     * @param _studentName Name of the student
     * @param _courseName Name of the course
     * @param _collegeName Name of the college/university
     * @param _purpose Purpose of fundraising (tuition, books, etc.)
     * @param _requiredAmount Required amount in wei
     * @param _description Detailed description
     */
    function createCampaign(
        string memory _studentName,
        string memory _courseName,
        string memory _collegeName,
        string memory _purpose,
        uint256 _requiredAmount,
        string memory _description
    ) public returns (uint256) {
        require(_requiredAmount > 0, "Required amount must be greater than 0");
        require(bytes(_studentName).length > 0, "Student name is required");
        require(bytes(_courseName).length > 0, "Course name is required");
        require(bytes(_description).length > 0, "Description is required");
        
        campaignCount++;
        
        campaigns[campaignCount] = Campaign({
            id: campaignCount,
            student: payable(msg.sender),
            studentName: _studentName,
            courseName: _courseName,
            collegeName: _collegeName,
            purpose: _purpose,
            requiredAmount: _requiredAmount,
            raisedAmount: 0,
            description: _description,
            createdAt: block.timestamp,
            isActive: true,
            isCompleted: false
        });
        
        studentCampaigns[msg.sender].push(campaignCount);
        
        emit CampaignCreated(
            campaignCount,
            msg.sender,
            _studentName,
            _requiredAmount,
            block.timestamp
        );
        
        return campaignCount;
    }
    
    /**
     * @dev Donate to a campaign
     * @param _campaignId ID of the campaign to donate to
     */
    function donate(uint256 _campaignId) 
        public 
        payable 
        campaignExists(_campaignId) 
        campaignActive(_campaignId) 
    {
        require(msg.value > 0, "Donation amount must be greater than 0");
        
        Campaign storage campaign = campaigns[_campaignId];
        
        campaign.raisedAmount += msg.value;
        
        // Record donation
        campaignDonations[_campaignId].push(Donation({
            campaignId: _campaignId,
            donor: msg.sender,
            amount: msg.value,
            timestamp: block.timestamp
        }));
        
        totalDonatedByDonor[msg.sender] += msg.value;
        
        emit DonationReceived(_campaignId, msg.sender, msg.value, block.timestamp);
        
        // Check if campaign goal is reached
        if (campaign.raisedAmount >= campaign.requiredAmount) {
            campaign.isCompleted = true;
            emit CampaignCompleted(_campaignId, campaign.raisedAmount, block.timestamp);
        }
    }
    
    /**
     * @dev Withdraw raised funds by campaign student
     * @param _campaignId ID of the campaign
     */
    function withdrawFunds(uint256 _campaignId) 
        public 
        campaignExists(_campaignId) 
        onlyCampaignStudent(_campaignId) 
    {
        Campaign storage campaign = campaigns[_campaignId];
        require(campaign.raisedAmount > 0, "No funds to withdraw");
        
        uint256 amount = campaign.raisedAmount;
        
        // Calculate platform fee
        uint256 fee = (amount * platformFee) / FEE_DENOMINATOR;
        uint256 studentAmount = amount - fee;
        
        // Reset raised amount
        campaign.raisedAmount = 0;
        campaign.isActive = false;
        
        // Transfer funds
        (bool successStudent, ) = campaign.student.call{value: studentAmount}("");
        require(successStudent, "Transfer to student failed");
        
        (bool successPlatform, ) = platformOwner.call{value: fee}("");
        require(successPlatform, "Transfer to platform failed");
        
        emit FundsWithdrawn(_campaignId, msg.sender, studentAmount, block.timestamp);
    }
    
    /**
     * @dev Get campaign details
     * @param _campaignId ID of the campaign
     */
    function getCampaign(uint256 _campaignId) 
        public 
        view 
        campaignExists(_campaignId) 
        returns (Campaign memory) 
    {
        return campaigns[_campaignId];
    }
    
    /**
     * @dev Get all donations for a campaign
     * @param _campaignId ID of the campaign
     */
    function getCampaignDonations(uint256 _campaignId) 
        public 
        view 
        campaignExists(_campaignId) 
        returns (Donation[] memory) 
    {
        return campaignDonations[_campaignId];
    }
    
    /**
     * @dev Get all campaigns created by a student
     * @param _student Address of the student
     */
    function getStudentCampaigns(address _student) 
        public 
        view 
        returns (uint256[] memory) 
    {
        return studentCampaigns[_student];
    }
    
    /**
     * @dev Get all active campaigns
     */
    function getActiveCampaigns() public view returns (uint256[] memory) {
        uint256 activeCount = 0;
        
        // Count active campaigns
        for (uint256 i = 1; i <= campaignCount; i++) {
            if (campaigns[i].isActive) {
                activeCount++;
            }
        }
        
        // Collect active campaign IDs
        uint256[] memory activeCampaignIds = new uint256[](activeCount);
        uint256 index = 0;
        
        for (uint256 i = 1; i <= campaignCount; i++) {
            if (campaigns[i].isActive) {
                activeCampaignIds[index] = i;
                index++;
            }
        }
        
        return activeCampaignIds;
    }
    
    /**
     * @dev Update platform fee (only owner)
     * @param _newFee New fee in basis points
     */
    function updatePlatformFee(uint256 _newFee) public onlyPlatformOwner {
        require(_newFee <= 500, "Fee cannot exceed 5%"); // Max 5%
        platformFee = _newFee;
    }
    
    /**
     * @dev Emergency pause campaign (only owner)
     * @param _campaignId ID of the campaign
     */
    function pauseCampaign(uint256 _campaignId) 
        public 
        onlyPlatformOwner 
        campaignExists(_campaignId) 
    {
        campaigns[_campaignId].isActive = false;
    }
    
    /**
     * @dev Get contract balance
     */
    function getContractBalance() public view returns (uint256) {
        return address(this).balance;
    }
    
    /**
     * @dev Fallback function to receive ETH
     */
    receive() external payable {}
}
