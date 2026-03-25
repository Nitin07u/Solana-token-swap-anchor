import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Swap } from "../target/types/swap";
import {
  createMint,
  createAssociatedTokenAccount,
  mintTo,
  getAssociatedTokenAddressSync,
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID,
  getAccount
} from "@solana/spl-token";
import { assert } from "chai";

describe("swap", () => {
  anchor.setProvider(anchor.AnchorProvider.env());

  const provider = anchor.getProvider() as anchor.AnchorProvider;
  const program = anchor.workspace.swap as Program<Swap>;

  const alice = anchor.web3.Keypair.generate();
  const bob = anchor.web3.Keypair.generate();

  let tokenMintA: anchor.web3.PublicKey;
  let tokenMintB: anchor.web3.PublicKey;

  let aliceTokenAccountA: anchor.web3.PublicKey;
  let aliceTokenAccountB: anchor.web3.PublicKey;
  let bobTokenAccountA: anchor.web3.PublicKey;
  let bobTokenAccountB: anchor.web3.PublicKey;

  let offer: anchor.web3.PublicKey;
  let vault: anchor.web3.PublicKey;

  const offerId = new anchor.BN(1);
  const tokenAOfferedAmount = new anchor.BN(1000);
  const tokenBWantedAmount = new anchor.BN(2000);

  before(async () => {
    // 1. Airdrop SOL
    const airdropAlice = await provider.connection.requestAirdrop(alice.publicKey, 10 * anchor.web3.LAMPORTS_PER_SOL);
    const airdropBob = await provider.connection.requestAirdrop(bob.publicKey, 10 * anchor.web3.LAMPORTS_PER_SOL);
    
    const latestBlockHash = await provider.connection.getLatestBlockhash();
    await provider.connection.confirmTransaction({
      blockhash: latestBlockHash.blockhash,
      lastValidBlockHeight: latestBlockHash.lastValidBlockHeight,
      signature: airdropAlice
    });
    await provider.connection.confirmTransaction({
        blockhash: latestBlockHash.blockhash,
        lastValidBlockHeight: latestBlockHash.lastValidBlockHeight,
        signature: airdropBob
    });

    // 2. Create Mints
    tokenMintA = await createMint(provider.connection, alice, alice.publicKey, null, 6);
    tokenMintB = await createMint(provider.connection, bob, bob.publicKey, null, 6);

    // 3. Create initial ATAs
    aliceTokenAccountA = await createAssociatedTokenAccount(provider.connection, alice, tokenMintA, alice.publicKey);
    bobTokenAccountB = await createAssociatedTokenAccount(provider.connection, bob, tokenMintB, bob.publicKey);
    
    // We get the addresses for ATAs that will be init_if_needed in contract
    bobTokenAccountA = getAssociatedTokenAddressSync(tokenMintA, bob.publicKey);
    aliceTokenAccountB = getAssociatedTokenAddressSync(tokenMintB, alice.publicKey);

    // 4. Mint tokens to Alice and Bob
    await mintTo(provider.connection, alice, tokenMintA, aliceTokenAccountA, alice, 10000);
    await mintTo(provider.connection, bob, tokenMintB, bobTokenAccountB, bob, 10000);

    // 5. Derive PDAs
    offer = anchor.web3.PublicKey.findProgramAddressSync(
      [
        Buffer.from("offer"),
        alice.publicKey.toBuffer(),
        offerId.toArrayLike(Buffer, "le", 8)
      ],
      program.programId
    )[0];

    vault = getAssociatedTokenAddressSync(tokenMintA, offer, true);
  });

  it("Puts the tokens Alice offers into the vault", async () => {
    console.log("Creating offer...");
    await program.methods
      .makeOffer(offerId, tokenAOfferedAmount, tokenBWantedAmount)
      .accounts({
        maker: alice.publicKey,
        tokenMintA,
        tokenMintB,
        makeTokenAccountA: aliceTokenAccountA,
        offer,
        vault,
        systemProgram: anchor.web3.SystemProgram.programId,
        tokenProgram: TOKEN_PROGRAM_ID,
        associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
      } as any)
      .signers([alice])
      .rpc();

    // Verify vault received tokens
    const vaultAccount = await getAccount(provider.connection, vault);
    assert.strictEqual(vaultAccount.amount.toString(), tokenAOfferedAmount.toString());
    
    const offerAccountState = await program.account.offer.fetch(offer);
    assert.strictEqual(offerAccountState.maker.toBase58(), alice.publicKey.toBase58());
  });

  it("Transfers tokens from vault to Bob and completes swap", async () => {
    console.log("Taking offer...");
    await program.methods
      .takeOffer()
      .accounts({
        taker: bob.publicKey,
        maker: alice.publicKey,
        tokenMintA,
        tokenMintB,
        takerTokenAccountA: bobTokenAccountA,
        takerTokenAccountB: bobTokenAccountB,
        makerTokenAccountB: aliceTokenAccountB,
        offer,
        vault,
        systemProgram: anchor.web3.SystemProgram.programId,
        tokenProgram: TOKEN_PROGRAM_ID,
        associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
      } as any)
      .signers([bob])
      .rpc();

    // Verify bob received token A
    const bobAccountA = await getAccount(provider.connection, bobTokenAccountA);
    assert.strictEqual(bobAccountA.amount.toString(), tokenAOfferedAmount.toString());

    // Verify alice received token B
    const aliceAccountB = await getAccount(provider.connection, aliceTokenAccountB);
    assert.strictEqual(aliceAccountB.amount.toString(), tokenBWantedAmount.toString());
    
    // Ensure vault is closed
    const vaultAccountInfo = await provider.connection.getAccountInfo(vault);
    assert.isNull(vaultAccountInfo, "Vault should be closed");

    // Ensure offer account is closed
    const offerAccountInfo = await provider.connection.getAccountInfo(offer);
    assert.isNull(offerAccountInfo, "Offer should be closed");
  });
});
