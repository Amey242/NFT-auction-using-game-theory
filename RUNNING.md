# How to Run the Project

## Prerequisites
- Node.js and npm installed
- **IPFS Desktop** installed (for storing NFT data)
- MetaMask browser extension

## 0. Install IPFS Desktop (Required!)

**Download and install IPFS Desktop:**
1. Go to: https://github.com/ipfs/ipfs-desktop/releases
2. Download the latest Windows `.exe` installer
3. Install and **launch IPFS Desktop**
4. The app should show "IPFS is running" in the system tray

> ⚠️ **IMPORTANT**: IPFS Desktop must be running BEFORE you try to mint NFTs!

## 1. Setup
Open a terminal and navigate to the `minty` directory:
```bash
cd minty
npm install
```

## 2. Start Local Blockchain

### Option A: Windows (Recommended)
Run the Windows batch script:
```bash
.\start-local-environment.bat
```

### Option B: Git Bash/WSL
Run the shell script:
```bash
./start-local-environment.sh
```

### Option C: Manual
Just start Hardhat (IPFS Desktop handles the rest):
```bash
npx hardhat node
```

*Keep this terminal open.*

## 3. Deploy Contracts
Open a **new terminal** window, navigate to `minty`, and deploy the contracts.
```bash
cd minty
node src/index.js deploy --network localhost
```
*This command will deploy the contracts and automatically generate `frontend/config.json` with the new addresses.*

## 4. (Optional) Mint Test NFTs
To create NFTs for testing:
```bash
node src/index.js mint test-nft.png --name "Test NFT" --description "My first NFT"
```
Note the Token ID returned (e.g., "Token ID: 1")

## 5. Run Frontend
You can simply open `frontend/base.html` in your web browser.
Alternatively, you can serve it using a simple HTTP server:
```bash
cd frontend
npx http-server
```
Then open `http://localhost:8080` in your browser.

## 6. Connect MetaMask
1. Add custom network in MetaMask:
   - Network Name: `Localhost`
   - RPC URL: `http://127.0.0.1:8545`
   - Chain ID: `31337`
   - Currency Symbol: `ETH`

2. Import a test account from Hardhat (copy private key from the terminal running `npx hardhat node`)

## Troubleshooting

**Error: "fetch failed" / "ECONNREFUSED"**
- Make sure IPFS Desktop is installed and running
- Check that IPFS Desktop shows as "Running" in the system tray

**Cannot connect to blockchain**
- Make sure `npx hardhat node` is running in a terminal
- Check MetaMask is connected to the Localhost network

**Deployment fails**
- Stop and restart the Hardhat node
- Redeploy contracts
