# Surviving with Friends

A bullet heaven where the horde is your friends, and the shop only sells ways to hurt them less.

The gun fires where you walk. It starts perfect. Scrap buys **downgrades**: a slack trigger, short powder, a bent sight that flinches off faces you know, and eventually cloth rounds that can only shove. Time pays. Friends cost. Zero gone is the point. Make it to morning.

## Play

- **Move:** WASD, or drag anywhere on a phone.
- **Dash:** Space, or the dash button.
- **Shop:** opens on its own. Buy a downgrade, or reroll. Digit keys buy the offer in that slot.
- **Score:** time survived, minus the friends who are gone.

Cloth rounds are the dream purchase. After that, nothing you fire can kill.

## Run it

```bash
npm install
npm run dev
```

Then open [http://127.0.0.1:8080](http://127.0.0.1:8080).

```bash
npm run typecheck
npm run build
```

The game lives in `src/game` (simulation) and `src/components/Survivors.tsx` (canvas, shop, touch). Friends and their lines are in `src/game/cast.ts`. The downgrade catalog is `src/game/downs.ts`.
