# Mallow's picnic implementation plan

Approved scope: implement the first resident project discussed in chat. Keep the current town and existing user edits. No dependencies or deployment.

1. Add tested picnic state and readiness rules: accept once, choose an open meadow spot, place seating and greenery around it, complete a fresh coffee task, celebrate once. Preserve progress in the existing town save and accept older saves.
2. Connect Mallow's dialogue and Mina's existing service. Supply a free bench and tree through existing inventory. Add a collapsible project invitation and useful travel/build actions; keep daily quests secondary.
3. Render a picnic blanket and refreshments at the chosen location. Reuse the existing Mallow and Puff actors at the completed picnic, with remembered dialogue. Furnishing removal pauses their visits without erasing the completed project.
4. Run picnic, town-progress, save, and nearby regression checks; build; inspect the local desktop/mobile experience. Leave all changes reviewable on codex/mallow-picnic.

Completed 2026-09-15. The production build and all 11 relevant test scripts pass. Browser playthrough verified the free starter items, placement checks, Mina's drinks, inviting both guests, and the completed picnic surviving reload. Desktop and mobile layouts were checked. Seating accepts the editor's full scale range and custom asset names; the checklist explains placement problems and makes clear that sitting is optional. No deployment performed.

Chapter 2 added 2026-09-16: A Night at Camp, requested by Fern after the picnic. Includes a free bench and lantern, Mina's existing coffee task, two returning evening guests, and Town Memories. Picnic and camp rewards are 10 and 15 coins, claimed once, including existing completed picnic saves. Browser playthrough verified acceptance, furniture placement, drinks, invitations, dialogue, coin claims, and reload persistence. The 12 relevant regression scripts pass, including daily rollover preserving reward claims. House-guest chapter remains future work.
