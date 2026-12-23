// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {ERC1155} from "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import {ERC1155Supply} from "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155Supply.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

/// @title TicketPass
/// @notice ERC-1155 event tickets, where each token id is one event.
/// @dev Tickets are minted by a sponsored relayer holding `MINTER_ROLE`. Per-wallet rate limits are
/// enforced off-chain by the relayer; on-chain, only the per-event supply cap applies.
contract TicketPass is ERC1155, ERC1155Supply, AccessControl, Pausable {
    using Strings for uint256;

    struct EventConfig {
        uint256 maxSupply;
        bool transferable;
        bool exists;
    }

    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");

    /// @notice Configuration for each event. `exists` means "configured", unlike
    /// `ERC1155Supply.exists(id)`, which means "has at least one ticket in circulation".
    mapping(uint256 id => EventConfig) public eventConfig;

    string private _baseURI;

    event EventConfigured(uint256 indexed id, uint256 maxSupply, bool transferable);
    event TransferableUpdated(uint256 indexed id, bool transferable);
    event BaseURIUpdated(string newBaseURI);

    error EventDoesNotExist(uint256 id);
    error InvalidMaxSupply(uint256 id, uint256 maxSupply, uint256 currentSupply);
    error MaxSupplyExceeded(uint256 id, uint256 requested, uint256 available);
    error TokenNotTransferable(uint256 id);

    /// @param initialBaseURI Metadata prefix including its trailing slash, e.g. `ipfs://<cid>/`.
    constructor(string memory initialBaseURI) ERC1155("") {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _baseURI = initialBaseURI;
        emit BaseURIUpdated(initialBaseURI);
    }

    /// @notice Creates an event, or updates an existing one.
    /// @dev `maxSupply` must be non-zero and cannot drop below the number of tickets in circulation.
    function configureEvent(uint256 id, uint256 maxSupply, bool transferable) external onlyRole(DEFAULT_ADMIN_ROLE) {
        uint256 currentSupply = totalSupply(id);
        if (maxSupply == 0 || maxSupply < currentSupply) {
            revert InvalidMaxSupply(id, maxSupply, currentSupply);
        }

        eventConfig[id] = EventConfig({maxSupply: maxSupply, transferable: transferable, exists: true});
        emit EventConfigured(id, maxSupply, transferable);
    }

    /// @notice Turns wallet-to-wallet transfers on, or off (soulbound mode), for an event.
    function setTransferable(uint256 id, bool transferable) external onlyRole(DEFAULT_ADMIN_ROLE) {
        if (!eventConfig[id].exists) revert EventDoesNotExist(id);

        eventConfig[id].transferable = transferable;
        emit TransferableUpdated(id, transferable);
    }

    /// @notice Sets the metadata prefix, including its trailing slash.
    function setBaseURI(string calldata newBaseURI) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _baseURI = newBaseURI;
        emit BaseURIUpdated(newBaseURI);
    }

    /// @notice Pauses minting. Transfers are unaffected.
    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
    }

    /// @notice Resumes minting.
    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }

    /// @notice Mints `amount` tickets for event `id` to `to`.
    function mintTo(address to, uint256 id, uint256 amount) external onlyRole(MINTER_ROLE) whenNotPaused {
        EventConfig storage config = eventConfig[id];
        if (!config.exists) revert EventDoesNotExist(id);

        // Cannot underflow: supply never exceeds maxSupply, here or in configureEvent.
        uint256 available = config.maxSupply - totalSupply(id);
        if (amount > available) revert MaxSupplyExceeded(id, amount, available);

        _mint(to, id, amount, "");
    }

    /// @notice Metadata location for an event: `<baseURI><id>.json`.
    function uri(uint256 id) public view override returns (string memory) {
        return string.concat(_baseURI, id.toString(), ".json");
    }

    function supportsInterface(bytes4 interfaceId) public view override(ERC1155, AccessControl) returns (bool) {
        return super.supportsInterface(interfaceId);
    }

    /// @dev Blocks wallet-to-wallet transfers of non-transferable tickets. Mints and burns always pass.
    function _update(address from, address to, uint256[] memory ids, uint256[] memory values)
        internal
        override(ERC1155, ERC1155Supply)
    {
        if (from != address(0) && to != address(0)) {
            for (uint256 i = 0; i < ids.length; ++i) {
                if (!eventConfig[ids[i]].transferable) revert TokenNotTransferable(ids[i]);
            }
        }
        super._update(from, to, ids, values);
    }
}
