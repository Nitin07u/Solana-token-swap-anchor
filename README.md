# 🚀 Solana Token Swap (Anchor)

A decentralized **token swap protocol** built using the Solana blockchain and Anchor framework.

This project demonstrates how two users can securely exchange tokens without intermediaries or fees using smart contracts.

---

## ✨ Overview

* Alice owns Token A but wants Token B
* Bob owns Token B but wants Token A
* Alice creates an offer
* Bob accepts the offer
* Tokens are swapped securely via a vault
* ✅ Both parties receive 100% of tokens (no fees)

---

## 🔄 How It Works

1. **Create Offer**

   * Alice deposits Token A into a program-controlled vault
   * Defines how much Token B she wants

2. **Take Offer**

   * Bob accepts the offer
   * Transfers Token B to Alice
   * Receives Token A from the vault

3. **Swap Completed**

   * Trustless execution via smart contract
   * No third-party involvement

---

## 🧪 Test Results

```bash
swap
Creating offer...
✔ Puts the tokens Alice offers into the vault

Taking offer...
✔ Transfers tokens from vault to Bob and completes swap

2 passing (4s)
```

---

## 🛠 Tech Stack

* ⚡ Solana Blockchain
* 🦀 Rust (Smart Contracts)
* ⚓ Anchor Framework
* 📜 TypeScript (Testing)
* 💰 SPL Token Program

---

## 📁 Project Structure

```bash
programs/swap/
  ├── src/
  │   ├── instructions/
  │   │   ├── make_offer.rs
  │   │   ├── take_offer.rs
  │   │   └── initialize.rs
  │   ├── state/
  │   ├── constants.rs
  │   ├── error.rs
  │   └── lib.rs

tests/
  └── swap.ts
```

---

## 🔐 Key Features

* Secure vault-based token locking
* Trustless peer-to-peer token swap
* Fully tested with real transaction simulation
* Clean modular Anchor architecture

---

## 💡 Learnings

This project helped in understanding:

* Program Derived Addresses (PDAs)
* Cross Program Invocations (CPI)
* Token transfers using SPL Token
* Writing real-world Anchor tests
* Smart contract architecture on Solana

---

## 🚀 Future Improvements

* Add frontend UI (React + Wallet Adapter)
* Deploy on Solana Devnet
* Add fee mechanism
* Support partial fills

---

## 👨‍💻 Author

**Nitin Upadhyaya**

* Web3 Developer | Solana | Anchor
* Passionate about building decentralized applications

---

## ⭐ Show Your Support

If you like this project:

* Star ⭐ the repo
* Fork 🍴 it
* Share 🔗 with others

---

## 📜 License

This project is open-source and available under the MIT License.

