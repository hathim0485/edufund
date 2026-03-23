export async function getEthInrRate(): Promise<number> {
  // Uses CoinGecko public API to get the current ETH to INR rate.
  try {
    const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=inr');
    if (!res.ok) {
      console.warn('CoinGecko API returned error, using fallback rate');
      return 300000;
    }
    const data = await res.json();
    return data.ethereum?.inr ?? 300000;
  } catch (err) {
    console.warn('Failed to reach CoinGecko (network error), using fallback rate', err);
    return 300000; // Fallback rate
  }
}

export function formatINR(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(value);
}

export function formatETH(value: number) {
  return `${value.toFixed(6)} ETH`;
}
