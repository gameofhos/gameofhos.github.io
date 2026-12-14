# The Game of Ho's

A Christmas card game for phones and tablets. Play at https://gameofhos.github.io

- `index.html`: the whole game. The starting item list is the `ITEMS` array.
- `config.js`: Firebase web config (public by design).
- `firestore.rules`: database rules, pasted into the Firebase console with the admin's email filled in.
- Admin screen: https://gameofhos.github.io/#admin
- Test button (skip ahead 1 hour): add `?test` to the link.
- Publishing an update: bump `APP_VERSION` in `index.html` and `version.json` to the same new value (open apps reload when they differ), and bump the cache name in `sw.js`.
