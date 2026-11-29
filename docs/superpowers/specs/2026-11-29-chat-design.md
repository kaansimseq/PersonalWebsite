# Chat Card Design (short)

## Intent

Visitors learn what Kaan does by tapping preset questions in a messaging-style card. The answers are written in Kaan's own words and appear with a typing effect. The new title is **AI-Native Software Developer**.

## Goals

- The card sits between the title and the dock, in `main.profile`.
- It opens with a greeting bubble.
- Six preset questions appear as chips.
- Tapping a chip:
  - shows the question as Kaan's visitor bubble on the right;
  - shows a "typing…" indicator on the left;
  - types the answer out letter by letter.
- An asked chip disappears from the list.

## Non-goals and anti-goals

- No free-text input and no AI or backend. The site stays static on GitHub Pages.
- The card must not push the dock off the screen or overlap it.
- Screen readers must not announce the answer letter by letter.

## Approaches

| Approach | Trade-off | Decision |
|---|---|---|
| Inline between the title and the dock | Always visible, but the photo and title shrink to make room | **Picked** by Kaan ("unvan ile dock arasına") |
| A dock tile that opens a chat window | Keeps the page minimal, but visitors may not notice it | Not picked |

## Decided

- **Layout:**
  - The card is `min(520px, 100%)` wide and about 280px tall. Messages scroll inside the card.
  - Chips sit on one row along the bottom and scroll sideways.
  - The title shrinks from 72px to `clamp(28px, 7vw, 48px)`, and the avatar from 112px to 88px.
  - On short screens the page scrolls.
- **Copy:** exactly as approved in chat; see `QA` in `script.js`. Answers 4 and 5 are two bubbles each. Answer 6 ends with a bubble holding LinkedIn and GitHub links. There is no e-mail.
- **Behaviour:**
  - While an answer is typing, the chips are disabled.
  - The log auto-scrolls to the bottom.
  - With `prefers-reduced-motion`, the text appears at once.
- **Accessibility:**
  - Each answer bubble holds the full text in a visually hidden span.
  - The typed copy is `aria-hidden`.
  - The chips are real `<button>`s.
- **Theme:** the card uses the existing `--dock-bg` and `--dock-border` tokens. Visitor bubbles are #0a84ff with white text. Kaan's bubbles get a new `--bubble` token for each theme.

## Left to the builder

The typing speed (about 18ms per character), the indicator timing (about 600ms), and the exact spacing.

## Builder's calls (Claude)

- No new sounds were added. They are easy to add later with the existing `tone()`.
- When all six questions are asked, the chip row disappears.
