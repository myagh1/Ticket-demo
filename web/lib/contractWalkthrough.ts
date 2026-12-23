/**
 * Excerpts of contracts/src/TicketPass.sol, with one level of indentation removed.
 * tests/contractWalkthrough.test.ts fails if they drift from the real file.
 */

export type Note = {
  /** First and last line in TicketPass.sol that the note explains. */
  lines: readonly [first: number, last: number];
  text: string;
};

export type Excerpt = {
  id: string;
  title: string;
  summary: string;
  startLine: number;
  code: string;
  notes: readonly Note[];
};

export const CONTRACT_SOURCE_URL =
  "https://github.com/myagh1/Ticket-demo/blob/main/contracts/src/TicketPass.sol";

export const EXCERPTS: readonly Excerpt[] = [
  {
    id: "event-config",
    title: "The terms of each event",
    summary:
      "Think of this as the term sheet. Every event has one, it is stored on the blockchain, and anyone can read it.",
    startLine: 17,
    code: `struct EventConfig {
    uint256 maxSupply;
    bool transferable;
    bool exists;
}`,
    notes: [
      { lines: [18, 18], text: "The most tickets that can be in circulation for this event." },
      { lines: [19, 19], text: "Whether holders may pass a ticket on to someone else." },
      {
        lines: [20, 20],
        text: "Confirms the event was set up on purpose, so nobody can mint for one that was never created.",
      },
    ],
  },
  {
    id: "mint-to",
    title: "Issuing a ticket",
    summary:
      "The only way a ticket comes into existence. It works like a payment approval: check authority, check the limit, then book the entry.",
    startLine: 83,
    code: `/// @notice Mints \`amount\` tickets for event \`id\` to \`to\`.
function mintTo(address to, uint256 id, uint256 amount) external onlyRole(MINTER_ROLE) whenNotPaused {
    EventConfig storage config = eventConfig[id];
    if (!config.exists) revert EventDoesNotExist(id);

    // Cannot underflow: supply never exceeds maxSupply, here or in configureEvent.
    uint256 available = config.maxSupply - totalSupply(id);
    if (amount > available) revert MaxSupplyExceeded(id, amount, available);

    _mint(to, id, amount, "");
}`,
    notes: [
      {
        lines: [84, 84],
        text: "Only an approved minter may call this. Here that is the relayer wallet. It also refuses to run while minting is paused.",
      },
      { lines: [86, 86], text: "Stops if the event was never set up." },
      {
        lines: [89, 90],
        text: "The supply cap. It counts what is left and rejects any request for more, so an event cannot be oversold past its cap.",
      },
      { lines: [92, 92], text: "Every check has passed. Record the ticket in the recipient's name." },
    ],
  },
  {
    id: "update",
    title: "Controlling resale",
    summary:
      "Every mint and transfer passes through this function. That makes it the one place to enforce a transfer policy.",
    startLine: 104,
    code: `/// @dev Blocks wallet-to-wallet transfers of non-transferable tickets. Mints and burns always pass.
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
}`,
    notes: [
      {
        lines: [109, 109],
        text: "Picks out wallet-to-wallet transfers. New tickets have no previous owner, so they skip this check.",
      },
      {
        lines: [111, 111],
        text: "If the event is marked non-transferable, the transfer is refused. A ticket locked to its first owner is called soulbound.",
      },
      { lines: [114, 114], text: "Otherwise the standard, widely audited library moves the ticket." },
    ],
  },
  {
    id: "pause",
    title: "The emergency stop",
    summary:
      "A circuit breaker. If something looks wrong, an administrator can stop new tickets while the team investigates.",
    startLine: 73,
    code: `/// @notice Pauses minting. Transfers are unaffected.
function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
    _pause();
}`,
    notes: [
      {
        lines: [73, 73],
        text: "The stop is deliberately narrow. Existing tickets can still be transferred, so holders are never frozen.",
      },
      {
        lines: [74, 74],
        text: "Reserved for the administrator, a separate role from the relayer that mints.",
      },
    ],
  },
];
