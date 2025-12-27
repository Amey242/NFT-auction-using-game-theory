const provider = new ethers.BrowserProvider(window.ethereum);
let signer;
let userAddress = null;

// Toast notification system
function showToast(message, type = "success") {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.className = `toast ${type}`;
  toast.style.display = "block";
  setTimeout(() => {
    toast.style.display = "none";
  }, 3000);
}

// Update wallet display
function updateWalletDisplay(address) {
  const walletElement = document.getElementById("wallet-address");
  if (address) {
    const shortAddress = `${address.slice(0, 6)}...${address.slice(-4)}`;
    walletElement.textContent = shortAddress;
  } else {
    walletElement.textContent = "Connect Wallet";
  }
}

const nftAbi = [
  "constructor(string tokenName, string symbol)",
  "error ERC721IncorrectOwner(address sender, uint256 tokenId, address owner)",
  "error ERC721InsufficientApproval(address operator, uint256 tokenId)",
  "error ERC721InvalidApprover(address approver)",
  "error ERC721InvalidOperator(address operator)",
  "error ERC721InvalidOwner(address owner)",
  "error ERC721InvalidReceiver(address receiver)",
  "error ERC721InvalidSender(address sender)",
  "error ERC721NonexistentToken(uint256 tokenId)",
  "event Approval(address indexed owner, address indexed approved, uint256 indexed tokenId)",
  "event ApprovalForAll(address indexed owner, address indexed operator, bool approved)",
  "event BatchMetadataUpdate(uint256 _fromTokenId, uint256 _toTokenId)",
  "event MetadataUpdate(uint256 _tokenId)",
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
  "function approve(address to, uint256 tokenId)",
  "function balanceOf(address owner) view returns (uint256)",
  "function getApproved(uint256 tokenId) view returns (address)",
  "function isApprovedForAll(address owner, address operator) view returns (bool)",
  "function mintToken(address owner, string metadataURI) returns (uint256)",
  "function name() view returns (string)",
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function safeTransferFrom(address from, address to, uint256 tokenId)",
  "function safeTransferFrom(address from, address to, uint256 tokenId, bytes data)",
  "function setApprovalForAll(address operator, bool approved)",
  "function supportsInterface(bytes4 interfaceId) view returns (bool)",
  "function symbol() view returns (string)",
  "function tokenURI(uint256 tokenId) view returns (string)",
  "function transferFrom(address from, address to, uint256 tokenId)",
];
let nftAddress = null;
let nftContract = null;

const auctionAbi = [
  "event Bid(address indexed bidder, uint256 indexed listingId, uint256 amount, uint256 timestamp)",
  "event List(address indexed lister, address indexed nft, uint256 indexed nftId, uint256 listingId, uint256 minPrice, uint256 endTime, uint256 timestamp)",
  "function bid(uint256 listingId) payable",
  "function end(uint256 listingId)",
  "function getListing(uint256 listingId) view returns (address, uint256, uint256, uint256, uint256)",
  "function list(address nft, uint256 nftId, uint256 minPrice, uint256 numHours)",
  "function onERC721Received(address operator, address from, uint256 tokenId, bytes data) returns (bytes4)",
  "function withdrawFunds()",
];
let auctionAddress = null;
let auctionContract = null;

async function loadConfig() {
  try {
    const response = await fetch("config.json");
    const config = await response.json();
    nftAddress = config.nftAddress;
    auctionAddress = config.auctionAddress;
  } catch (error) {
    console.error("Failed to load config:", error);
    showToast("Failed to load contract configuration", "error");
  }
}

async function getAccess() {
  if (nftContract) return;
  
  if (!nftAddress || !auctionAddress) {
    await loadConfig();
  }

  await provider.send("eth_requestAccounts", []);
  signer = await provider.getSigner();
  userAddress = await signer.getAddress();
  updateWalletDisplay(userAddress);
  nftContract = new ethers.Contract(nftAddress, nftAbi, signer);
  auctionContract = new ethers.Contract(auctionAddress, auctionAbi, signer);
}

async function list() {
  await getAccess();
  const id = document.getElementById("token-id").value;
  const minPrice = document.getElementById("min-price-list").value;
  const duration = document.getElementById("list-duration").value;

  if (!id || !minPrice || !duration) {
    showToast("Please fill in all fields", "error");
    return;
  }

  try {
    const tx = await auctionContract.list(nftAddress, id, minPrice, duration);
    showToast("Transaction submitted...", "success");
    await tx.wait();
    showToast("NFT listed successfully!", "success");
  } catch (error) {
    showToast(error.reason || error.message || "Transaction failed", "error");
  }
}

async function end() {
  await getAccess();
  const id = document.getElementById("listing-id-end").value;

  if (!id) {
    showToast("Please enter a listing ID", "error");
    return;
  }

  try {
    const tx = await auctionContract.end(id);
    showToast("Transaction submitted...", "success");
    await tx.wait();
    showToast("Auction ended successfully!", "success");
  } catch (error) {
    showToast(error.reason || error.message || "Transaction failed", "error");
  }
}

async function bid() {
  await getAccess();
  const id = document.getElementById("listing-id-bid").value;
  const amount = document.getElementById("bid-amount").value;

  if (!id || !amount) {
    showToast("Please fill in all fields", "error");
    return;
  }

  try {
    const tx = await auctionContract.bid(id, { value: amount });
    showToast("Transaction submitted...", "success");
    await tx.wait();
    showToast("Bid placed successfully!", "success");
  } catch (error) {
    showToast(error.reason || error.message || "Transaction failed", "error");
  }
}

async function approve() {
  await getAccess();
  const id = document.getElementById("token-id-approve").value;

  if (!id) {
    showToast("Please enter a token ID", "error");
    return;
  }

  try {
    const tx = await nftContract.approve(auctionAddress, id);
    showToast("Transaction submitted...", "success");
    await tx.wait();
    showToast("Approval granted successfully!", "success");
  } catch (error) {
    showToast(error.reason || error.message || "Transaction failed", "error");
  }
}

async function withdrawFunds() {
  await getAccess();

  try {
    const tx = await auctionContract.withdrawFunds();
    showToast("Transaction submitted...", "success");
    await tx.wait();
    showToast("Funds withdrawn successfully!", "success");
  } catch (error) {
    showToast(error.reason || error.message || "Transaction failed", "error");
  }
}

async function view() {
  await getAccess();
  const id = document.getElementById("listing-id-view").value;

  if (!id) {
    showToast("Please enter a listing ID", "error");
    return;
  }

  try {
    const result = await auctionContract.getListing(id);

    // Format contract address
    const contractAddr = result[0];
    const shortContract = `${contractAddr.slice(0, 8)}...${contractAddr.slice(
      -6
    )}`;
    document.getElementById("contract-address").textContent = shortContract;
    document.getElementById("contract-address").title = contractAddr;

    document.getElementById("nft-id").textContent = result[1].toString();
    document.getElementById("current-bid").textContent = formatWei(
      result[2].toString()
    );
    document.getElementById("min-price-view").textContent = formatWei(
      result[3].toString()
    );

    // Format end time
    const endTime = Number(result[4]);
    if (endTime > 0) {
      const now = Date.now();
      if (endTime * 1000 > now) {
        const remaining = endTime * 1000 - now;
        const hours = Math.floor(remaining / 3600000);
        const mins = Math.floor((remaining % 3600000) / 60000);
        document.getElementById(
          "end-time-view"
        ).innerHTML = `<span class="highlight">${hours}h ${mins}m left</span>`;
      } else {
        document.getElementById("end-time-view").innerHTML =
          '<span class="warning">Ended</span>';
      }
    } else {
      document.getElementById("end-time-view").textContent = "-";
    }

    showToast("Listing loaded!", "success");
  } catch (error) {
    showToast("Listing not found or error loading", "error");
    console.error(error);
  }
}

// ============================================
// NASH EQUILIBRIUM & OPTIMAL BIDDING STRATEGY
// ============================================

/**
 * In a second-price sealed-bid auction (Vickrey auction), bidding your true valuation
 * is a dominant strategy and forms a Nash Equilibrium.
 *
 * For English auctions (ascending price), the Nash Equilibrium strategy is:
 * - Bid up to your true valuation
 * - Never bid more than your valuation (avoid winner's curse)
 * - The optimal bid increment is the minimum required to stay in the auction
 */

// Calculate optimal bid based on Nash Equilibrium principles
function calculateOptimalBid(currentBid, minPrice, yourValuation, numBidders) {
  const currentBidNum = BigInt(currentBid || 0);
  const minPriceNum = BigInt(minPrice || 0);
  const valuationNum = BigInt(yourValuation || 0);

  // Minimum bid is max of current bid + 1 or min price
  const minRequiredBid = currentBidNum > 0n ? currentBidNum + 1n : minPriceNum;

  // Nash Equilibrium: Never bid more than your valuation
  if (valuationNum < minRequiredBid) {
    return {
      optimalBid: 0n,
      shouldBid: false,
      reason: "Your valuation is below the minimum required bid. Do not bid.",
    };
  }

  // In English auction, optimal strategy is to bid minimum increment
  // until price reaches your valuation
  const optimalBid = minRequiredBid;

  return {
    optimalBid,
    shouldBid: true,
    maxBid: valuationNum,
    reason: `Bid the minimum (${optimalBid}) and continue until price reaches your valuation (${valuationNum})`,
  };
}

// Analyze Nash Equilibrium for the auction
function analyzeNashEquilibrium(
  currentBid,
  minPrice,
  yourValuation,
  numBidders
) {
  const n = Math.max(2, parseInt(numBidders) || 2);
  const v = BigInt(yourValuation || 0);
  const c = BigInt(currentBid || 0);
  const m = BigInt(minPrice || 0);

  // In a symmetric independent private value (IPV) auction:
  // Nash equilibrium is for each bidder to bid their true value (second-price)
  // or bid up to their true value (English auction)

  let equilibriumStrategy = "";
  let dominantStrategy = "";
  let expectedPayoff = 0n;

  if (v === 0n) {
    return {
      equilibriumStrategy: "Enter your valuation to analyze",
      dominantStrategy: "-",
      expectedPayoff: "0",
      optimalBid: "0",
    };
  }

  const minRequired = c > 0n ? c + 1n : m;

  if (v < minRequired) {
    equilibriumStrategy = "DO NOT BID - Valuation below minimum";
    dominantStrategy = "Exit auction";
    expectedPayoff = 0n;
  } else {
    equilibriumStrategy = "Bid minimum increment, continue to your valuation";
    dominantStrategy = "Truthful bidding (bid up to true value)";
    // Expected payoff = (valuation - expected winning price) * probability of winning
    // Simplified: (v - minRequired) / n (assuming uniform distribution)
    expectedPayoff = (v - minRequired) / BigInt(n);
  }

  return {
    equilibriumStrategy,
    dominantStrategy,
    expectedPayoff: expectedPayoff.toString(),
    optimalBid: v >= minRequired ? minRequired.toString() : "0",
  };
}

// Calculate payoff matrix for visualization
function generatePayoffMatrix(currentBid, minPrice, yourValuation, numBidders) {
  const v = Number(yourValuation) || 1000;
  const c = Number(currentBid) || 0;
  const m = Number(minPrice) || 100;
  const minRequired = c > 0 ? c + 1 : m;

  // Generate bid levels as percentages of valuation
  const bidLevels = [0, 0.5, 0.75, 1.0, 1.25].map((pct) => Math.round(v * pct));

  // Payoff calculation:
  // If you win: payoff = valuation - bid_paid
  // If you lose: payoff = 0
  // Risk of losing increases as others bid higher

  const matrix = [];
  const labels = bidLevels.map((b) =>
    b === 0 ? "No Bid" : `${b} (${Math.round((b / v) * 100)}%)`
  );

  // Row: Your bid, Column: Opponent's bid
  for (let i = 0; i < bidLevels.length; i++) {
    const row = [];
    for (let j = 0; j < bidLevels.length; j++) {
      const yourBid = bidLevels[i];
      const oppBid = bidLevels[j];

      let payoff;
      let isNash = false;

      if (yourBid === 0) {
        payoff = 0; // You don't participate
      } else if (yourBid < minRequired) {
        payoff = 0; // Invalid bid
      } else if (oppBid === 0 || yourBid > oppBid) {
        // You win - in English auction you pay your bid
        payoff = v - yourBid;
        if (payoff < 0) payoff = payoff; // Winner's curse
      } else if (yourBid === oppBid) {
        // Tie - assume 50% chance of winning
        payoff = (v - yourBid) / 2;
      } else {
        // You lose
        payoff = 0;
      }

      // Nash equilibrium: bidding at valuation (100%)
      if (bidLevels[i] === v && bidLevels[j] === v) {
        isNash = true;
      }

      row.push({ payoff, isNash });
    }
    matrix.push(row);
  }

  return { matrix, labels };
}

// Assess risks
function assessRisks(currentBid, minPrice, yourValuation, numBidders) {
  const v = Number(yourValuation) || 0;
  const c = Number(currentBid) || 0;
  const n = Math.max(2, parseInt(numBidders) || 2);

  // Winner's curse risk: high when many bidders (common value auction)
  let winnersCurseRisk = "Low";
  if (n > 5) winnersCurseRisk = "High";
  else if (n > 3) winnersCurseRisk = "Medium";

  // Overbidding risk
  let overbidRisk = "Low";
  if (c > v * 0.9 && c > 0) overbidRisk = "High";
  else if (c > v * 0.7 && c > 0) overbidRisk = "Medium";

  // Competition level
  let competitionLevel = "Low";
  if (n > 5) competitionLevel = "High";
  else if (n > 3) competitionLevel = "Medium";

  return { winnersCurseRisk, overbidRisk, competitionLevel };
}

// Format wei to readable string
function formatWei(wei) {
  const num = BigInt(wei);
  if (num >= 1000000000000000000n) {
    return (Number(num) / 1e18).toFixed(4) + " ETH";
  } else if (num >= 1000000000n) {
    return (Number(num) / 1e9).toFixed(2) + " Gwei";
  }
  return num.toString() + " wei";
}

// Render payoff matrix as HTML table
function renderPayoffMatrix(matrixData) {
  const { matrix, labels } = matrixData;

  let html = "<table><thead><tr><th>Your Bid ↓ / Opponent →</th>";
  labels.forEach((label) => {
    html += `<th>${label}</th>`;
  });
  html += "</tr></thead><tbody>";

  matrix.forEach((row, i) => {
    html += `<tr><th>${labels[i]}</th>`;
    row.forEach((cell) => {
      const cellClass = cell.isNash ? "nash-cell" : "";
      const payoffStr = cell.payoff >= 0 ? `+${cell.payoff}` : cell.payoff;
      html += `<td class="${cellClass}">${payoffStr}</td>`;
    });
    html += "</tr>";
  });

  html += "</tbody></table>";
  return html;
}

// Main strategy analysis function
async function analyzeStrategy() {
  await getAccess();

  const listingId = document.getElementById("strategy-listing-id").value;
  const yourValuation = document.getElementById("your-valuation").value;
  const numBidders = document.getElementById("num-bidders").value || "2";

  if (!yourValuation) {
    showToast("Please enter your valuation for the NFT", "error");
    return;
  }

  showToast("Analyzing strategy...", "success");

  let currentBid = "0";
  let minPrice = "0";
  let endTime = 0;

  // Fetch listing data if listing ID provided
  if (listingId) {
    try {
      const result = await auctionContract.getListing(listingId);
      currentBid = result[2].toString();
      minPrice = result[3].toString();
      endTime = Number(result[4]);
    } catch (error) {
      console.log("Could not fetch listing, using manual values");
    }
  }

  // Update current state display
  document.getElementById("strategy-current-bid").textContent =
    formatWei(currentBid);
  document.getElementById("strategy-min-price").textContent =
    formatWei(minPrice);
  document.getElementById("strategy-your-value").textContent =
    formatWei(yourValuation);

  // Time remaining
  if (endTime > 0) {
    const now = Math.floor(Date.now() / 1000);
    const remaining = endTime - now;
    if (remaining > 0) {
      const hours = Math.floor(remaining / 3600);
      const mins = Math.floor((remaining % 3600) / 60);
      document.getElementById(
        "strategy-time-left"
      ).textContent = `${hours}h ${mins}m`;
    } else {
      document.getElementById("strategy-time-left").innerHTML =
        '<span class="warning">ENDED</span>';
    }
  } else {
    document.getElementById("strategy-time-left").textContent = "-";
  }

  // Nash Equilibrium Analysis
  const nash = analyzeNashEquilibrium(
    currentBid,
    minPrice,
    yourValuation,
    numBidders
  );
  document.getElementById("nash-strategy").textContent =
    nash.equilibriumStrategy;
  document.getElementById("optimal-bid").textContent = formatWei(
    nash.optimalBid
  );
  document.getElementById("expected-payoff").textContent = formatWei(
    nash.expectedPayoff
  );
  document.getElementById("dominant-strategy").textContent =
    nash.dominantStrategy;

  // Optimal bid calculation
  const optimal = calculateOptimalBid(
    currentBid,
    minPrice,
    yourValuation,
    numBidders
  );

  // Strategy recommendation
  let recommendation = "";
  let reasoning = "";

  if (!optimal.shouldBid) {
    recommendation = '<span class="warning">⛔ DO NOT BID</span>';
    reasoning = optimal.reason;
  } else {
    recommendation = `<span class="highlight">✅ BID ${formatWei(
      optimal.optimalBid.toString()
    )}</span>`;
    reasoning = `Nash Equilibrium strategy: ${
      optimal.reason
    }. Maximum bid should not exceed your valuation of ${formatWei(
      yourValuation
    )}.`;
  }

  document.getElementById("strategy-recommendation").innerHTML = recommendation;
  document.getElementById("strategy-reasoning").textContent = reasoning;

  // Risk analysis
  const risks = assessRisks(currentBid, minPrice, yourValuation, numBidders);
  document.getElementById("winners-curse-risk").innerHTML = `<span class="${
    risks.winnersCurseRisk === "High"
      ? "warning"
      : risks.winnersCurseRisk === "Medium"
      ? ""
      : "highlight"
  }">${risks.winnersCurseRisk}</span>`;
  document.getElementById("overbid-risk").innerHTML = `<span class="${
    risks.overbidRisk === "High"
      ? "warning"
      : risks.overbidRisk === "Medium"
      ? ""
      : "highlight"
  }">${risks.overbidRisk}</span>`;
  document.getElementById("competition-level").textContent =
    risks.competitionLevel;

  // Payoff matrix
  const matrixData = generatePayoffMatrix(
    currentBid,
    minPrice,
    yourValuation,
    numBidders
  );
  document.getElementById("payoff-matrix").innerHTML =
    renderPayoffMatrix(matrixData);
}
