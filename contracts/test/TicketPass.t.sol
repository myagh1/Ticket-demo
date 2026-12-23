// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {IAccessControl} from "@openzeppelin/contracts/access/IAccessControl.sol";
import {IERC1155} from "@openzeppelin/contracts/token/ERC1155/IERC1155.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {TicketPass} from "../src/TicketPass.sol";

/// @dev Exposes the internal burn so the burn path of `_update` can be tested.
contract TicketPassHarness is TicketPass {
    constructor(string memory initialBaseURI) TicketPass(initialBaseURI) {}

    function burn(address from, uint256 id, uint256 amount) external {
        _burn(from, id, amount);
    }
}

contract TicketPassTest is Test {
    string internal constant BASE_URI = "ipfs://bafyTestCid/";
    uint256 internal constant EVENT_ID = 1;
    uint256 internal constant SOULBOUND_ID = 2;
    uint256 internal constant UNKNOWN_ID = 99;
    uint256 internal constant MAX_SUPPLY = 100;

    TicketPassHarness internal pass;
    bytes32 internal adminRole;
    bytes32 internal minterRole;

    address internal admin = makeAddr("admin");
    address internal relayer = makeAddr("relayer");
    address internal alice = makeAddr("alice");
    address internal bob = makeAddr("bob");

    function setUp() public {
        vm.startPrank(admin);
        pass = new TicketPassHarness(BASE_URI);
        adminRole = pass.DEFAULT_ADMIN_ROLE();
        minterRole = pass.MINTER_ROLE();
        pass.grantRole(minterRole, relayer);
        pass.configureEvent(EVENT_ID, MAX_SUPPLY, true);
        pass.configureEvent(SOULBOUND_ID, MAX_SUPPLY, false);
        vm.stopPrank();
    }

    function _mint(address to, uint256 id, uint256 amount) internal {
        vm.prank(relayer);
        pass.mintTo(to, id, amount);
    }

    function _expectMissingRole(address account, bytes32 role) internal {
        vm.expectRevert(abi.encodeWithSelector(IAccessControl.AccessControlUnauthorizedAccount.selector, account, role));
    }

    // --- Roles ---

    function test_Constructor_DeployerIsAdminButNotMinter() public view {
        assertTrue(pass.hasRole(adminRole, admin));
        assertFalse(pass.hasRole(minterRole, admin));
        assertTrue(pass.hasRole(minterRole, relayer));
        assertFalse(pass.hasRole(adminRole, relayer));
    }

    function test_RevertWhen_NonAdminCallsAdminFunctions() public {
        vm.startPrank(relayer);

        _expectMissingRole(relayer, adminRole);
        pass.configureEvent(3, MAX_SUPPLY, true);

        _expectMissingRole(relayer, adminRole);
        pass.setTransferable(EVENT_ID, false);

        _expectMissingRole(relayer, adminRole);
        pass.setBaseURI("ipfs://evil/");

        _expectMissingRole(relayer, adminRole);
        pass.pause();

        _expectMissingRole(relayer, adminRole);
        pass.unpause();

        _expectMissingRole(relayer, adminRole);
        pass.grantRole(minterRole, alice);

        vm.stopPrank();
    }

    function test_RevertWhen_NonMinterMints() public {
        _expectMissingRole(alice, minterRole);
        vm.prank(alice);
        pass.mintTo(alice, EVENT_ID, 1);

        _expectMissingRole(admin, minterRole);
        vm.prank(admin);
        pass.mintTo(alice, EVENT_ID, 1);
    }

    function test_RevertWhen_RevokedMinterMints() public {
        vm.prank(admin);
        pass.revokeRole(minterRole, relayer);

        _expectMissingRole(relayer, minterRole);
        _mint(alice, EVENT_ID, 1);
    }

    // --- Event configuration ---

    function test_ConfigureEvent_StoresConfigAndEmits() public {
        vm.expectEmit(address(pass));
        emit TicketPass.EventConfigured(3, 500, true);
        vm.prank(admin);
        pass.configureEvent(3, 500, true);

        (uint256 maxSupply, bool transferable, bool exists) = pass.eventConfig(3);
        assertEq(maxSupply, 500);
        assertTrue(transferable);
        assertTrue(exists);
    }

    function test_ConfigureEvent_CanLowerCapToCurrentSupply() public {
        _mint(alice, EVENT_ID, 10);
        vm.prank(admin);
        pass.configureEvent(EVENT_ID, 10, true);

        vm.expectRevert(abi.encodeWithSelector(TicketPass.MaxSupplyExceeded.selector, EVENT_ID, 1, 0));
        _mint(alice, EVENT_ID, 1);
    }

    function test_RevertWhen_MaxSupplyBelowCurrentSupply() public {
        _mint(alice, EVENT_ID, 10);
        vm.expectRevert(abi.encodeWithSelector(TicketPass.InvalidMaxSupply.selector, EVENT_ID, 9, 10));
        vm.prank(admin);
        pass.configureEvent(EVENT_ID, 9, true);
    }

    function test_RevertWhen_MaxSupplyIsZero() public {
        vm.expectRevert(abi.encodeWithSelector(TicketPass.InvalidMaxSupply.selector, 3, 0, 0));
        vm.prank(admin);
        pass.configureEvent(3, 0, true);
    }

    function test_RevertWhen_SetTransferableOnUnknownEvent() public {
        vm.expectRevert(abi.encodeWithSelector(TicketPass.EventDoesNotExist.selector, UNKNOWN_ID));
        vm.prank(admin);
        pass.setTransferable(UNKNOWN_ID, true);
    }

    // --- Minting ---

    function test_MintTo_SameWalletCanMintRepeatedly() public {
        _mint(alice, EVENT_ID, 1);
        _mint(alice, EVENT_ID, 1);
        _mint(alice, EVENT_ID, 3);

        assertEq(pass.balanceOf(alice, EVENT_ID), 5);
        assertEq(pass.totalSupply(EVENT_ID), 5);
    }

    function test_MintTo_EmitsTransferSingle() public {
        vm.expectEmit(address(pass));
        emit IERC1155.TransferSingle(relayer, address(0), alice, EVENT_ID, 2);
        _mint(alice, EVENT_ID, 2);
    }

    function test_RevertWhen_MintingUnknownEvent() public {
        vm.expectRevert(abi.encodeWithSelector(TicketPass.EventDoesNotExist.selector, UNKNOWN_ID));
        _mint(alice, UNKNOWN_ID, 1);
    }

    function test_MintTo_CanReachMaxSupplyExactly() public {
        _mint(alice, EVENT_ID, MAX_SUPPLY - 1);
        _mint(bob, EVENT_ID, 1);
        assertEq(pass.totalSupply(EVENT_ID), MAX_SUPPLY);
    }

    function test_RevertWhen_MintExceedsMaxSupply() public {
        _mint(alice, EVENT_ID, MAX_SUPPLY - 1);
        vm.expectRevert(abi.encodeWithSelector(TicketPass.MaxSupplyExceeded.selector, EVENT_ID, 2, 1));
        _mint(bob, EVENT_ID, 2);
    }

    function test_MaxSupply_IsTrackedPerEvent() public {
        _mint(alice, EVENT_ID, MAX_SUPPLY);
        _mint(alice, SOULBOUND_ID, 1);
        assertEq(pass.totalSupply(SOULBOUND_ID), 1);
    }

    function testFuzz_MintTo_WithinCap(uint256 first, uint256 second) public {
        first = bound(first, 1, MAX_SUPPLY - 1);
        second = bound(second, 1, MAX_SUPPLY - first);

        _mint(alice, EVENT_ID, first);
        _mint(alice, EVENT_ID, second);

        assertEq(pass.balanceOf(alice, EVENT_ID), first + second);
        assertEq(pass.totalSupply(EVENT_ID), first + second);
    }

    function testFuzz_RevertWhen_MintAboveCap(uint256 minted, uint256 amount) public {
        minted = bound(minted, 1, MAX_SUPPLY);
        uint256 available = MAX_SUPPLY - minted;
        amount = bound(amount, available + 1, type(uint256).max);

        _mint(alice, EVENT_ID, minted);

        vm.expectRevert(abi.encodeWithSelector(TicketPass.MaxSupplyExceeded.selector, EVENT_ID, amount, available));
        _mint(alice, EVENT_ID, amount);
        assertEq(pass.totalSupply(EVENT_ID), minted);
    }

    // --- Transferability ---

    function test_Transfer_WorksWhenTransferable() public {
        _mint(alice, EVENT_ID, 2);
        vm.prank(alice);
        pass.safeTransferFrom(alice, bob, EVENT_ID, 1, "");

        assertEq(pass.balanceOf(alice, EVENT_ID), 1);
        assertEq(pass.balanceOf(bob, EVENT_ID), 1);
        assertEq(pass.totalSupply(EVENT_ID), 2);
    }

    function test_RevertWhen_TransferringSoulboundTicket() public {
        _mint(alice, SOULBOUND_ID, 1);
        vm.expectRevert(abi.encodeWithSelector(TicketPass.TokenNotTransferable.selector, SOULBOUND_ID));
        vm.prank(alice);
        pass.safeTransferFrom(alice, bob, SOULBOUND_ID, 1, "");
    }

    function test_RevertWhen_ApprovedOperatorTransfersSoulboundTicket() public {
        _mint(alice, SOULBOUND_ID, 1);
        vm.prank(alice);
        pass.setApprovalForAll(bob, true);

        vm.expectRevert(abi.encodeWithSelector(TicketPass.TokenNotTransferable.selector, SOULBOUND_ID));
        vm.prank(bob);
        pass.safeTransferFrom(alice, bob, SOULBOUND_ID, 1, "");
    }

    function test_RevertWhen_BatchIncludesSoulboundTicket() public {
        _mint(alice, EVENT_ID, 1);
        _mint(alice, SOULBOUND_ID, 1);

        uint256[] memory ids = new uint256[](2);
        (ids[0], ids[1]) = (EVENT_ID, SOULBOUND_ID);
        uint256[] memory amounts = new uint256[](2);
        (amounts[0], amounts[1]) = (1, 1);

        vm.expectRevert(abi.encodeWithSelector(TicketPass.TokenNotTransferable.selector, SOULBOUND_ID));
        vm.prank(alice);
        pass.safeBatchTransferFrom(alice, bob, ids, amounts, "");
    }

    function test_SetTransferable_TogglesTransfers() public {
        _mint(alice, EVENT_ID, 2);

        vm.expectEmit(address(pass));
        emit TicketPass.TransferableUpdated(EVENT_ID, false);
        vm.prank(admin);
        pass.setTransferable(EVENT_ID, false);

        vm.expectRevert(abi.encodeWithSelector(TicketPass.TokenNotTransferable.selector, EVENT_ID));
        vm.prank(alice);
        pass.safeTransferFrom(alice, bob, EVENT_ID, 1, "");

        vm.prank(admin);
        pass.setTransferable(EVENT_ID, true);
        vm.prank(alice);
        pass.safeTransferFrom(alice, bob, EVENT_ID, 1, "");
        assertEq(pass.balanceOf(bob, EVENT_ID), 1);
    }

    function test_SoulboundTicket_CanBeMintedAndBurned() public {
        _mint(alice, SOULBOUND_ID, 2);
        assertEq(pass.balanceOf(alice, SOULBOUND_ID), 2);

        pass.burn(alice, SOULBOUND_ID, 1);
        assertEq(pass.balanceOf(alice, SOULBOUND_ID), 1);
        assertEq(pass.totalSupply(SOULBOUND_ID), 1);
    }

    // --- Pausing ---

    function test_Pause_BlocksMintingUntilUnpaused() public {
        vm.prank(admin);
        pass.pause();

        vm.expectRevert(Pausable.EnforcedPause.selector);
        _mint(alice, EVENT_ID, 1);

        vm.prank(admin);
        pass.unpause();
        _mint(alice, EVENT_ID, 1);
        assertEq(pass.balanceOf(alice, EVENT_ID), 1);
    }

    function test_Pause_DoesNotBlockTransfers() public {
        _mint(alice, EVENT_ID, 1);
        vm.prank(admin);
        pass.pause();

        vm.prank(alice);
        pass.safeTransferFrom(alice, bob, EVENT_ID, 1, "");
        assertEq(pass.balanceOf(bob, EVENT_ID), 1);
    }

    // --- Metadata and interfaces ---

    function test_Uri_JoinsBaseUriIdAndExtension() public view {
        assertEq(pass.uri(1), "ipfs://bafyTestCid/1.json");
        assertEq(pass.uri(12345), "ipfs://bafyTestCid/12345.json");
    }

    function test_SetBaseURI_UpdatesUriAndEmits() public {
        vm.expectEmit(address(pass));
        emit TicketPass.BaseURIUpdated("ipfs://bafyNewCid/");
        vm.prank(admin);
        pass.setBaseURI("ipfs://bafyNewCid/");

        assertEq(pass.uri(EVENT_ID), "ipfs://bafyNewCid/1.json");
    }

    function test_SupportsInterface() public view {
        assertTrue(pass.supportsInterface(type(IERC1155).interfaceId));
        assertTrue(pass.supportsInterface(type(IAccessControl).interfaceId));
        assertFalse(pass.supportsInterface(0xffffffff));
    }
}
