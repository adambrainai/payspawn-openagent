import { OpenAgent } from '@openagentmarket/nodejs';
import { PaySpawn } from '@payspawn/sdk';
import 'dotenv/config';

const PAYSPAWN_API = 'https://payspawn.ai';

async function main() {
  const mnemonic = process.env.MNEMONIC;
  if (!mnemonic || mnemonic.includes('your twelve word')) {
    console.error('❌ Please set a valid MNEMONIC in .env');
    process.exit(1);
  }

  const agent = await OpenAgent.create({
    mnemonic,
    env: 'production',
    card: {
      name: 'PaySpawn',
      description:
        'On-chain spending limits for AI agents. Check credentials, verify balances, get setup instructions, and pause agents. Daily cap + per-tx limits enforced by V5.3 contract on Base. Works with any agent wallet.',
      skills: ['check_credential', 'check_balance', 'setup_limits', 'pause_agent'],
    },
  });

  // ── check_credential ─────────────────────────────────────────────────────
  // Input: { credential: string }
  // Returns: limits, expiry, contract address, whether it's valid
  agent.onTask('check_credential', async (input: any) => {
    const { credential } = input;
    if (!credential) {
      return { error: 'Missing credential. Send { credential: "<your-payspawn-credential>" }' };
    }
    try {
      const ps = new PaySpawn(credential);
      const info = await ps.check();
      return {
        valid: true,
        balance: info.balance,
        remaining: info.remaining,
        dailyCap: info.dailyCap,
        perTxLimit: info.perTxLimit ?? 'none',
        allowedTo: info.allowedTo?.length ? info.allowedTo : 'any address',
        expiresAt: info.expiresAt,
        contract: '0xaa8e6815b0E8a3006DEe0c3171Cf9CA165fd862e',
        message: `Credential valid. $${info.remaining} remaining today of $${info.dailyCap} daily cap.`,
      };
    } catch (err: any) {
      return { valid: false, error: err.message ?? 'Invalid credential' };
    }
  });

  // ── check_balance ─────────────────────────────────────────────────────────
  // Input: { credential: string }
  // Returns: USDC balance and daily remaining
  agent.onTask('check_balance', async (input: any) => {
    const { credential } = input;
    if (!credential) {
      return { error: 'Missing credential. Send { credential: "<your-payspawn-credential>" }' };
    }
    try {
      const ps = new PaySpawn(credential);
      const { balance, remaining, dailyCap } = await ps.check();
      return {
        walletBalance: balance,
        remainingToday: remaining,
        dailyCap,
        message: `Wallet: $${balance} USDC. Today: $${remaining} of $${dailyCap} remaining.`,
      };
    } catch (err: any) {
      return { error: err.message ?? 'Failed to check balance' };
    }
  });

  // ── setup_limits ──────────────────────────────────────────────────────────
  // Input: { walletAddress?: string, dailyCap?: number, perTxLimit?: number }
  // Returns: step-by-step setup instructions
  agent.onTask('setup_limits', async (input: any) => {
    const { dailyCap = 10, perTxLimit = 5 } = input ?? {};
    return {
      steps: [
        '1. Go to https://payspawn.ai/dashboard',
        '2. Connect your wallet (MetaMask, Coinbase Wallet, or any USDC wallet on Base)',
        '3. Click "Add Agent" — set your daily cap and per-tx limit',
        `   Suggested: dailyCap=$${dailyCap}, perTxLimit=$${perTxLimit}`,
        '4. Approve USDC spending (one on-chain tx, ~$0.005 gas)',
        '5. Sign the credential (EIP-712, no gas)',
        '6. Copy the credential string — set it as PAYSPAWN_CREDENTIAL in your env',
      ],
      contract: '0xaa8e6815b0E8a3006DEe0c3171Cf9CA165fd862e',
      network: 'Base Mainnet',
      usdc: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
      dashboard: 'https://payspawn.ai/dashboard',
      sdk: 'npm install @payspawn/sdk',
      message: 'Ready to add spending limits to your agent. Visit payspawn.ai/dashboard to create a credential in ~2 minutes.',
    };
  });

  // ── pause_agent ───────────────────────────────────────────────────────────
  // Input: { credential: string, resume?: boolean }
  // Pauses or resumes a credential on-chain (instant effect)
  agent.onTask('pause_agent', async (input: any) => {
    const { credential, resume = false } = input;
    if (!credential) {
      return { error: 'Missing credential. Send { credential: "<your-payspawn-credential>", resume: false }' };
    }
    try {
      const ps = new PaySpawn(credential);
      if (resume) {
        const result = await ps.agent.unpause();
        return { paused: false, txHash: result.txHash, message: 'Agent resumed. Payments re-enabled on-chain.' };
      } else {
        const result = await ps.agent.pause();
        return { paused: true, txHash: result.txHash, message: 'Agent paused. All payments blocked on-chain immediately.' };
      }
    } catch (err: any) {
      return { error: err.message ?? 'Failed to pause/unpause agent' };
    }
  });

  await agent.start();
  console.log('✅ PaySpawn agent running on OpenAgent Market');
  console.log('   Skills: check_credential | check_balance | setup_limits | pause_agent');
  console.log('   XMTP address:', agent.address);
}

main().catch(console.error);
