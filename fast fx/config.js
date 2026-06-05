// ========== CRYPTO ADDRESSES CONFIGURATION ==========
// Your wallet addresses are pre-filled below

const CRYPTO_ADDRESSES = {
    // ===== STABLECOINS (Multi-Network) =====
    usdt: {
        name: "USDT",
        icon: "https://cryptologos.cc/logos/tether-usdt-logo.svg",
        networks: {
            bep20: {
                name: "BEP20",
                chain: "BNB Chain",
                address: "0x6eDF67B0b70D9888BBc5b7509222C16A58d96861",
                icon: "https://cryptologos.cc/logos/bnb-bnb-logo.svg"
            },
            aptos: {
                name: "APTOS",
                chain: "Aptos",
                address: "0x14ef262582d6fabdf1a3969561dd4fd07f574b887dcd56c544abf2649df0c775",
                icon: "https://cryptologos.cc/logos/aptos-apt-logo.svg"
            },
            eth: {
                name: "ETH",
                chain: "ERC20",
                address: "0x6eDF67B0b70D9888BBc5b7509222C16A58d96861",
                icon: "https://cryptologos.cc/logos/ethereum-eth-logo.svg"
            },
            solana: {
                name: "SOLANA",
                chain: "Solana",
                address: "AxVZiUL9BBKf7LScXdYuE5ZsDLmfCn5HZpfxZcHUvLta",
                icon: "https://cryptologos.cc/logos/solana-sol-logo.svg"
            },
            avax: {
                name: "AVAX",
                chain: "C-Chain",
                address: "0x6eDF67B0b70D9888BBc5b7509222C16A58d96861",
                icon: "https://cryptologos.cc/logos/avalanche-avax-logo.svg"
            },
            polygon: {
                name: "POLYGON",
                chain: "MATIC",
                address: "0x6eDF67B0b70D9888BBc5b7509222C16A58d96861",
                icon: "https://cryptologos.cc/logos/polygon-matic-logo.svg"
            },
            arbitrum: {
                name: "ARBITRUM",
                chain: "Arbitrum",
                address: "0x6eDF67B0b70D9888BBc5b7509222C16A58d96861",
                icon: "https://cryptologos.cc/logos/arbitrum-arb-logo.svg"
            },
            trc20: {
                name: "TRC20",
                chain: "TRON",
                address: "AxVZiUL9BBKf7LScXdYuE5ZsDLmfCn5HZpfxZcHUvLta",
                icon: "https://cryptologos.cc/logos/tron-trx-logo.svg"
            }
        }
    },
    
    usdc: {
        name: "USD COIN",
        icon: "https://cryptologos.cc/logos/usd-coin-usdc-logo.svg",
        networks: {
            bep20: {
                name: "BEP20",
                chain: "BNB Chain",
                address: "0x6eDF67B0b70D9888BBc5b7509222C16A58d96861",
                icon: "https://cryptologos.cc/logos/bnb-bnb-logo.svg"
            },
            aptos: {
                name: "APTOS",
                chain: "Aptos",
                address: "0x14ef262582d6fabdf1a3969561dd4fd07f574b887dcd56c544abf2649df0c775",
                icon: "https://cryptologos.cc/logos/aptos-apt-logo.svg"
            },
            eth: {
                name: "ETH",
                chain: "ERC20",
                address: "0x6eDF67B0b70D9888BBc5b7509222C16A58d96861",
                icon: "https://cryptologos.cc/logos/ethereum-eth-logo.svg"
            },
            solana: {
                name: "SOLANA",
                chain: "Solana",
                address: "AxVZiUL9BBKf7LScXdYuE5ZsDLmfCn5HZpfxZcHUvLta",
                icon: "https://cryptologos.cc/logos/solana-sol-logo.svg"
            },
            avax: {
                name: "AVAX",
                chain: "C-Chain",
                address: "0x6eDF67B0b70D9888BBc5b7509222C16A58d96861",
                icon: "https://cryptologos.cc/logos/avalanche-avax-logo.svg"
            },
            polygon: {
                name: "POLYGON",
                chain: "MATIC",
                address: "0x6eDF67B0b70D9888BBc5b7509222C16A58d96861",
                icon: "https://cryptologos.cc/logos/polygon-matic-logo.svg"
            },
            arbitrum: {
                name: "ARBITRUM",
                chain: "Arbitrum",
                address: "0x6eDF67B0b70D9888BBc5b7509222C16A58d96861",
                icon: "https://cryptologos.cc/logos/arbitrum-arb-logo.svg"
            }
        }
    },
    
    // ===== MAJOR CRYPTOCURRENCIES =====
    btc: {
        name: "BITCOIN",
        network: "BTC",
        icon: "https://cryptologos.cc/logos/bitcoin-btc-logo.svg",
        address: "16g2ZjBDggTzcARh9uYTTd7QSLiGEGydb"
    },
    eth: {
        name: "ETHEREUM",
        network: "ERC20",
        icon: "https://cryptologos.cc/logos/ethereum-eth-logo.svg",
        address: "0x6eDF67B0b70D9888BBc5b7509222C16A58d96861"
    },
    sol: {
        name: "SOLANA",
        network: "SOL",
        icon: "https://cryptologos.cc/logos/solana-sol-logo.svg",
        address: "AxVZiUL9BBKf7LScXdYuE5ZsDLmfCn5HZpfxZcHUvLta"
    },
    avax: {
        name: "AVALANCHE",
        network: "C-Chain",
        icon: "https://cryptologos.cc/logos/avalanche-avax-logo.svg",
        address: "0x6eDF67B0b70D9888BBc5b7509222C16A58d96861"
    },
    matic: {
        name: "POLYGON",
        network: "MATIC",
        icon: "https://cryptologos.cc/logos/polygon-matic-logo.svg",
        address: "0x6eDF67B0b70D9888BBc5b7509222C16A58d96861"
    },
    ltc: {
        name: "LITECOIN",
        network: "LTC",
        icon: "https://cryptologos.cc/logos/litecoin-ltc-logo.svg",
        address: "LKKdHn31JLvXFQrasHtqjUgscehzMSm5Pg"
    },
    doge: {
        name: "DOGECOIN",
        network: "DOGE",
        icon: "https://cryptologos.cc/logos/dogecoin-doge-logo.svg",
        address: "D5EmZpfpX6akXcM2Rju71DniHa51bEcpFw"
    },
    trx: {
        name: "TRX",
        network: "TRC20",
        icon: "https://cryptologos.cc/logos/tron-trx-logo.svg",
        address: "TL5SxcbzPegpPscFRTondXw5JYkbhHaNqm"
    },
    bnb: {
        name: "BNB",
        network: "BEP20",
        icon: "https://cryptologos.cc/logos/bnb-bnb-logo.svg",
        address: "0x6eDF67B0b70D9888BBc5b7509222C16A58d96861"
    },
    ada: {
        name: "CARDANO",
        network: "ADA",
        icon: "https://cryptologos.cc/logos/cardano-ada-logo.svg",
        address: "addr1qytkjseqeypaxtqkfrq6va9xz4vtx5me28f5ep7tyz6jhdwr5p38my7e4h67xawt7t9czu760f2g7x04m79rm8lplpks9alaa7"
    }
};

// Helper function to get address
function getCryptoAddress(crypto, network = null) {
    if (!CRYPTO_ADDRESSES[crypto]) return null;
    
    const cryptoData = CRYPTO_ADDRESSES[crypto];
    
    if (cryptoData.networks && network) {
        if (cryptoData.networks[network]) {
            return cryptoData.networks[network].address;
        }
        return null;
    }
    
    return cryptoData.address || null;
}

// Helper function to get crypto details
function getCryptoDetails(crypto, network = null) {
    if (!CRYPTO_ADDRESSES[crypto]) return null;
    
    const cryptoData = CRYPTO_ADDRESSES[crypto];
    
    if (cryptoData.networks && network && cryptoData.networks[network]) {
        return {
            name: cryptoData.name,
            network: cryptoData.networks[network].name,
            chain: cryptoData.networks[network].chain,
            address: cryptoData.networks[network].address,
            icon: cryptoData.networks[network].icon || cryptoData.icon
        };
    }
    
    return {
        name: cryptoData.name,
        network: cryptoData.network,
        address: cryptoData.address,
        icon: cryptoData.icon
    };
}