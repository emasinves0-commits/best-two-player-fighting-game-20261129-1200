# Build report — best-two-player-fighting-game-20261129-1200

## RULES CHECKLIST (dibaca 29 Nov 2026, dari RULES.txt kit — 46.368 karakter)

1. KRITERIA JURI (urut, verbatim):
   C1: "A complete two-player fighting game, shown in screenshots of the game itself: two fighters on one screen, health bars, moves with ranges, and a round that ends with a winner. An entry that is not a playable game loses to one that is."
   C2: "Fun and depth: moves with distinct reach and recovery, a match-up you can learn, and rounds that reward reading your opponent."
   C3: "Feel and polish: hits that stop the action for a frame, a block that reads, and inputs that come out when you mean them."
   C4: "Look and originality: fighters distinct in silhouette and colour, a stage that never fights the sprites, and hit sparks that land. An entry copying an existing commercial game's names, characters, art, music or levels loses to an original one."
   C5: "Structure: the outline shows the game's own source split into files with one clear job each, named for what they do."
   Instruksi keputusan juri (verbatim): "The first criterion on which the two entries differ decides, unless a later one differs by much more." Tiap game = 2 panggilan (posisi dibalik), margin 1–5.
2. GERBANG BINER C1: tidak-jelas (RULES tidak menyebut C1 sebagai saklar biner — C1 adalah kriteria berbobot terkuat: "An entry that is not a playable game loses to one that is"). Perlakukan sebagai bobot kuat.
3. DESAIN SCREENING: final heat = 200 teratas dev board (4× paid place terakhir 50) + entri unrated; Swiss 3 ronde + playoff top 40. Dev: 12 game vs house games (4 fixed + 3 rungs dev-only). Prize line = top 50 final.
4. TIE-BREAK: seri persis pada win rate → lebih banyak game playoff antar entri yang seri, lalu receipt lebih awal.
5. APA YANG JURI LIHAT: contact sheet screenshot (cover besar di atas 768×480, sisanya kecil di bawah) + outline source (path file, ukuran, deklarasi pertama) — total 1.536 token, sheet mengambil sebagian besar. Yang TIDAK dilihat juri: keseluruhan source, gameplay itu sendiri.
6. HOUSE / ANCHOR dev: 4 fixed house games (starter kit = #2, game dodge-and-collect — BUKAN fighting game) + 3 rungs dev-only.
7. BATAS + MODE: hadiah $100 (1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3, 6–14 $2, 15–50 $1); deadline 30 Nov 2026 12:00 UTC (19:00 WIB); entryFeeUsd null / 0.00 = FREE; transcript mode bundle (sesi Muse app); house bar = 4 fixed house games.
8. HAL YANG TIDAK ADA DI RULES: tidak ada tie-break byte; playoff top 40 (bukan ukuran lain).

## Pola pemimpin
Blind rounds — leaderboard kosong, tidak ada entri kompetitor yang terlihat. Satu-satunya pola yang diketahui: house starter (#2) adalah game dodge-and-collect, bukan fighting game — fighter sungguhan mengalahkannya di C1.

## Celah baru
1. Depth fighting sungguhan: tiap move punya reach + recovery berbeda, meter + special, block yang terbaca (chip damage, blockstun) — kebanyakan entri cepat akan jadi "dua sprite saling pukul" tanpa sistem.
2. Cover screenshot yang menunjukkan SEMUA elemen C1 sekilas: dua fighter mid-clash, health bar, sparks, round pips, timer.
3. Struktur multi-file dengan nama deskriptif untuk outline C5 (config/input/fighter/moves/combat/effects/audio/render/shots/main).

## Game: "Rooftop Rumble — Vera vs Bram"
- Setting NON-Indonesia: rooftop kota fiktif "Halcyon City" saat senja, neon. Vera (fencer, ramping, teal — reach panjang, damage kecil, cepat) vs Bram (brawler, besar, oranye — reach pendek, damage besar, lambat).
- Kontrol P1: A/D gerak, W lompat, S block, F light, G heavy, H special (meter). P2: panah, , light, . heavy, / special.
- Sistem: hitstop, screen shake, spark particles, damage numbers, meter, chip damage saat block, best-of-3 rounds, timer 60 dtk, KO slow-mo.
- Suara: WebAudio synthesized (tanpa aset eksternal — semua file di bawah game/, tanpa network).
- Screenshot staging deterministik via ?shot= (start/play/clash/ko) di shots.js.

## Status
- [ ] Repo dibuat + About + badges
- [ ] Game ditulis (10 file src + index.html)
- [ ] main.ts ditulis + diedit (thinking_revised)
- [ ] Screenshot 4× (JPEG 1280×720, ≤256 KiB) — render asli dari kode game
- [ ] Push via PAT + verifikasi tree SHA
- [ ] Bundle + kit check 0 FAILED
- [ ] Laporan ke parent (tanpa submit — parent yang submit)
