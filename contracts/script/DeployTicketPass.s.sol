// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {TicketPass} from "../src/TicketPass.sol";

/// @notice Deploys TicketPass, authorizes the relayer, and configures the demo events.
/// @dev Env: RELAYER_ADDRESS (required), BASE_URI (optional; can be set later with `setBaseURI`).
/// Supply the deployer through a Foundry keystore (`--account`), never a key in source.
contract DeployTicketPass is Script {
    uint256 public constant DEMO_EVENT_COUNT = 3;
    uint256 public constant DEMO_MAX_SUPPLY = 10_000;

    error RelayerAddressIsZero();

    function run() external returns (TicketPass ticketPass) {
        address relayer = vm.envAddress("RELAYER_ADDRESS");
        if (relayer == address(0)) revert RelayerAddressIsZero();
        string memory baseURI = vm.envOr("BASE_URI", string(""));

        vm.startBroadcast();
        ticketPass = new TicketPass(baseURI);
        ticketPass.grantRole(ticketPass.MINTER_ROLE(), relayer);
        for (uint256 id = 1; id <= DEMO_EVENT_COUNT; ++id) {
            ticketPass.configureEvent(id, DEMO_MAX_SUPPLY, true);
        }
        vm.stopBroadcast();

        console.log("TicketPass:", address(ticketPass));
        console.log("Relayer:", relayer);
        if (bytes(baseURI).length == 0) {
            console.log("BASE_URI not set: call setBaseURI before minting publicly.");
        }
    }
}
