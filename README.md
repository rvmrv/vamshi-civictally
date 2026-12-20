# CivicTally · Community voting

[Live app](https://vamshi-civictally.vercel.app) · [M.R. Vamshi](https://github.com/rvmrv)

Choose a funding priority with three eligible voters and inspect a public tally.

## How it works

[Contract](projects/ballot/Ballot.sol) · [Tests](tests/contract.test.mjs) · [Interface](web/ui.mjs)

The build compiles Solidity 0.8.39 for Cancun. EthereumJS VM executes the bytecode in a fresh browser session. Ethers v6 encodes calls and decodes events and reverts. The activity panel reports execution gas, excluding network fees.

## Run locally

With Node 24, npm and Python 3 installed, run

    npm ci
    npm test
    python -m http.server 8080 --directory dist --bind 127.0.0.1

Open http://127.0.0.1:8080. Tests rebuild the client. Deploy dist as a static site with the supplied security headers.

## Scope

Votes are public. The poll can stall if an eligible voter abstains. Roles are simulated, with no wallet or external network. State clears on reload. Use sample data only. Independent AI-assisted portfolio work without a third-party audit. Do not use for real funds or protected records.

## Practical walkthrough

Vote as Ari, repeat the vote and try as Visitor. Finish the poll with Bea and Cam. The contract enforces one vote per eligible address. All three voters must participate before the result is final. Export the event log as JSON before resetting the session.

## Continuous checks

[Verification runs](https://github.com/rvmrv/vamshi-civictally/actions/workflows/verify.yml) test this repository on changes and check the public deployment daily.
