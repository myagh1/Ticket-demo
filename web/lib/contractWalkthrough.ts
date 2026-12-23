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
      "This works like a term sheet. Every event has one, and anyone can read it because it is stored on the blockchain.",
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
        text: "Marks the event as set up, so nobody can mint a ticket for one that was never created.",
      },
    ],
  },
  {
    id: "mint-to",
    title: "Issuing a ticket",
    summary:
      "Every ticket is created here. It runs like a payment approval: check who is asking, check the limit, then book the entry.",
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
        text: "Only an approved minter can call this, which here means the relayer wallet. It also refuses to run while minting is paused.",
      },
      { lines: [86, 86], text: "Stops if the event was never set up." },
      {
        lines: [89, 90],
        text: "This is the supply cap. It counts how many tickets are left and rejects a request for more than that, so an event cannot be oversold.",
      },
      { lines: [92, 92], text: "Every check has passed, so the ticket is recorded under the recipient's address." },
    ],
  },
  {
    id: "update",
    title: "Controlling resale",
    summary:
      "Every mint and transfer passes through this function, so it is the right place to enforce a resale policy.",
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
        text: "Picks out transfers between two wallets. A new ticket has no previous owner, so it skips this check.",
      },
      {
        lines: [111, 111],
        text: "If the event is marked non-transferable, the transfer is refused. A ticket locked to its first owner is called soulbound.",
      },
      { lines: [114, 114], text: "If nothing objects, the standard OpenZeppelin library moves the ticket." },
    ],
  },
  {
    id: "pause",
    title: "The emergency stop",
    summary:
      "This is a circuit breaker. If something looks wrong, an administrator can stop new tickets while they look into it.",
    startLine: 73,
    code: `/// @notice Pauses minting. Transfers are unaffected.
function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
    _pause();
}`,
    notes: [
      {
        lines: [73, 73],
        text: "Pausing only stops new tickets. Holders can still transfer the ones they have.",
      },
      {
        lines: [74, 74],
        text: "Only the administrator can do this. The relayer that mints has a separate role.",
      },
    ],
  },
];
