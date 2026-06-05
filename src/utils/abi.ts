export const CREATOR_FACTORY_ABI = [
  "function tipAndBuy(address tokenAddr, uint256 tokensToBuy) external payable",
  "function calculateBuyCost(uint256 currentSupply, uint256 amount) public pure returns (uint256 cost, uint256 fee)",
  "function launchToken(string memory name, string memory symbol) external returns (address)",
  "function allTokens(uint256 index) external view returns (address)",
  "function creators(address tokenAddr) external view returns (address creatorAddress, address token, uint256 accumulatedFees, bool isGraduated, uint256 totalReserve)",
  "function follow(address tokenAddr) external",
  "function unfollow(address tokenAddr) external",
  "function followers(address, address) external view returns (bool)",
  "function followerCount(address) external view returns (uint256)",
  "function costToSupply(uint256 s) public pure returns (uint256)",
  "function getAllTokensLength() external view returns (uint256)",
  "event TipAndBuy(address indexed token, address indexed sender, uint256 tipAmount, uint256 tokensBought, uint256 tokenCost)",
  "event TokenLaunched(address indexed token, address indexed creator, string name, string symbol)",
  "event TokenGraduated(address indexed token, uint256 totalReserve)",
  "event UserFollowed(address indexed token, address indexed user)",
  "event UserUnfollowed(address indexed token, address indexed user)"
];

export const CREATOR_TOKEN_ABI = [
  "function balanceOf(address account) external view returns (uint256)",
  "function totalSupply() external view returns (uint256)",
  "function decimals() external view returns (uint8)",
  "function symbol() external view returns (string)",
  "function name() external view returns (string)",
];

// Replace with actual Sepolia deployed address after running:
// npx hardhat run scripts/deploy.js --network sepolia
export const CREATOR_FACTORY_ADDRESS = process.env.NEXT_PUBLIC_FACTORY_ADDRESS ?? "0x5FbDB2315678afecb367f032d93F642f64180aa3";
