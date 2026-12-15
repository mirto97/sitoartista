# Adding paintings

For the PO. Paintings are added by dropping files in `uploads/inbox/` on the `arrivi` branch (D194). A GitHub Action (`.github/workflows/upload-quadri.yml`) processes them and opens a pull request into `dev` that you review and merge. No coding and no AI session are needed (D48).

## 1. Upload

1. On GitHub, open the repository, and in the branch menu switch to the branch **`arrivi`**. Open `uploads/inbox/`.
2. **Add file → Upload files**, drop the images (and the details files or the library sheet, see below). At most **100 files** per upload and **25 MB** per file: a bigger file cannot be uploaded through the web.
3. Choose **Commit directly to the `arrivi` branch** and commit.

Accepted images: `.jpg`, `.jpeg`, `.png`, `.webp` and the iPhone's `.heic` / `.heif` (any letter case, D195). A HEIC photo is read as it comes from the phone, rotation applied, and stored as a JPEG like any other photo. Anything else (stray files) is left where it is and listed as a warning in the pull request; so is a photo that cannot be read.

**Why `arrivi` and not `dev`.** Every file committed to `dev` stays in its history for good and is copied by every clone and every build, even after the Action has deleted it from the folder: about 100 photos of 4 MB would add roughly 400 MB. On `arrivi` the original photos are only in the history of that branch, which is thrown away (D194). The pull request into `dev` holds only the processed files in `content/quadri/`, never a file from `uploads/inbox/`. The photos themselves are kept in the photo archive (see *L'archivio delle foto*).

**What happens to `arrivi` after the merge.** When you merge the pull request, the Action recreates `arrivi` from the new `dev`: the branch starts again without the photos that were processed, and only the files the run left over are put back in `uploads/inbox/` (unsupported files, photos not named in the sheet, rows still waiting for their photo, the sheet itself while rows are left). If you close the pull request without merging, `arrivi` stays as it is. If `arrivi` has no files in `uploads/inbox/` and no pull request is open, nothing changes. Do not upload to `arrivi` between the merge and the end of the Action's run (a minute or two): a file uploaded in that moment is lost with the old branch.

**Uploading on `dev` still works** exactly as before (switch to `dev`, same steps): the pull request then also empties `uploads/inbox/` on `dev`. Use it only for a few small files, because the originals stay in `dev`'s history.

**One-time setup.** Create the branch once: in the branch menu type `arrivi` and choose **Create branch arrivi from dev**, after the pull request that introduced `arrivi` is merged. The Action that runs on a push is the one in the pushed branch, so a branch made before that merge would not start it.

Order: paintings are numbered in **file-name order**, continuing after the highest number already in `content/quadri/`. To control the order, prefix the names: `01-collina.jpg`, `02-ulivi.jpg`, … (`2-…` sorts before `10-…`).

## 2. File name and details

### Nome del file (D73)

The file name carries the main details: `titolo-tecnica-misure`, or `titolo-tecnica-misure-In_vendita-prezzoEUR` for a painting for sale.

```
Silenzio_del_Sakura-Acrilico_su_tela-24x30.jpg
Strada_di_Campagna-Olio_ed_acrilico_su_tela-50x70-In_vendita-200EUR.jpg
```

- Parts are separated by a dash (`-`); inside a part, an underscore (`_`) is a space. A dash inside the title splits it wrongly: the Action keeps the extra parts in the title and warns "titolo con trattino, controlla".
- **Misure**: `larghezza x altezza` in cm (width × height) (`24x30`, `30,5x40`; `x`, `X` or `×`), or `tondo50` / `Ø50` for a round painting (diameter in cm).
- **In vendita**: add `In_vendita`, then the price: `200EUR`, `200 EUR`, `200€` or just `200` (cents as `99,50`). `In_vendita` without a valid price marks it for sale and warns. A price without `In_vendita`, or any other extra part, is ignored with a warning.
- The first letter of the title and of the technique is capitalised, the rest stays as typed. Accents and apostrophes are fine.
- A name that does not follow the format (no measure part) falls back to the old rule: the title comes from the file name and a warning says so.
- Order: file-name order for now, so the hallway follows it (D76); an ordering rule or on-site feature comes later.

If a stated size does not match the photo's proportions (more than 3 % off), the upload PR opens with "Misure da controllare": the painting is shown whole anyway (D105), the size is kept as written. Fix the size with a `.txt` file (D100) or crop the photo to the painting's edges.

### Details file (optional extras and overrides)

For `01-collina.jpg`, add `01-collina.txt` (same base name) for what the name cannot carry (year, `alt`, "La mia storia"…), or to override the name: any key it sets wins over the file name. Italian keys, one per line, all optional:

```
titolo: Barca sul lago
anno: 2021
tecnica: Acrilico su tela
dimensioni: 50 x 70
forma: tondo
alt: Una barca a remi azzurra su un lago calmo
provvisoria: sì
etichette: mare, barca, estate
foto_piccola: sì
---
Ho dipinto questa barca un'estate...
```

| Key | Meaning |
| --- | --- |
| `titolo` | Title. Without it, taken from the file name (`Barca-Olio-50x70.jpg` → "Barca"; an old-style `03-barca_sul-lago.jpg` → "Barca sul lago") |
| `anno` | Four-digit year |
| `tecnica` | e.g. "Olio su tela" |
| `dimensioni` | "larghezza x altezza" in cm; `x`, `X` or `×`, decimal commas accepted (`30,5 × 40`) |
| `forma` | `rettangolare` (default) or `tondo` |
| `alt` | Description for screen readers. Without it: "Dipinto di Ilaria Massera: {titolo}" |
| `provvisoria` | `sì` / `si` / `no` (default `no`): marks a temporary photo to be replaced later |
| `foto_piccola` | `sì` / `no` (default `no`) (D197): accepts a small photo on purpose (see *Foto piccole*). Not stored in `index.md` |
| `etichette` | Tags (D175, D192): a comma-separated list, `mare, barca, estate`. Stored lowercase, spaces tidied, duplicates dropped, at most 20 tags of at most 40 characters (a longer or surplus tag is left out with a warning). Not shown on the site yet. A re-upload or a details file alone keeps the old tags unless it sets this key; an empty value changes nothing |
| `in_vendita` | `sì` / `no`: moves the painting between the rooms. `no` removes its zoom photo from the site (D87; the archive keeps the original) and keeps the stored price, which the site ignores while the painting is not for sale (D199); `sì` brings the stored price back and builds the zoom photo from the archive (D176) |
| after a line with only `---` | "La mia storia" text |

An unknown key or an invalid value (e.g. `anno: duemila`) never stops the run: the field is left out and a warning appears in the pull request.

### Qualità delle foto (D81, D85)

- **Foto normale** (every painting, for sale or not): upload the photo as it is; the Action shrinks it by itself so the file stays **under 1 MB** (PNG and WebP become JPEG). If it cannot get under 1 MB even at 2048 px, it says "oltre 1 MB anche a 2048 px" in the pull request.
- Paintings for sale appear **only** in "I miei quadri in vendita", never in the "I miei quadri" hallway (D77).

### L'archivio delle foto e la foto per lo zoom (D176, D191, ADR-012)

**One photo is enough.** Upload the painting's photo once, as your phone took it. The Action:

- keeps the photo as received (rotation applied, metadata removed, long side at most **6000 px**, quality 92, PNG kept; re-encoded as JPEG when over 25 MiB; a HEIC photo is stored as JPEG) in a private **photo archive**, a GitHub Release of this repository named `archivio-foto`, one file per painting. A new photo of the same painting replaces the archived one. The archive is outside the Git history, so it does not grow the repository. **Never delete that release**: it holds the original photos;
- puts on the site only `originale.jpg`, under 1 MB.

**The zoom photo is automatic.** A painting that ends the run **for sale** gets `alta-qualita.<jpg|png|webp>` on the site, **at most 15 MB** (D196), built from the archive: from the photo you just sent, or, when you only change a painting to for sale (a details file with `in_vendita: sì`, or an old painting that goes back on sale), from the archived photo, with no new upload. The pull request lists these as "Foto zoom dall'archivio: …". When a painting **leaves sale**, only the site's `alta-qualita.*` is removed (D87); the archive keeps the original, and it comes back when the painting returns to sale. If the painting has a zoom photo the archive does not yet have, the Action archives it first, so it is never lost.

### Foto ad alta qualità (D196)

The zoom photo on the site is at most **15 MB**. When the archived photo is bigger, the Action re-encodes it for the site only: JPEG at quality 85, then with the long side at 5000 px, then at 4000 px, until it fits. The archive keeps its photo whole (up to 25 MB, see above), so a better zoom can be built later. A photo that is bigger than 15 MB when you upload it, or whose archived copy is, is **accepted** and the pull request warns «{titolo}»: foto grande ({n} MB), sul sito ridotta per lo zoom; in archivio resta intera. Nothing to do: the warning only says that the site will not show it at full size.

### Foto piccole (D197)

A photo whose long side is under **1600 px**, or under **3000 px** for a painting that ends the run **for sale**, is too small for a good page or a good zoom. The painting is processed anyway, and the pull request lists it under **Foto piccole** with its long side (`{titolo}: lato lungo {px} px`). The status **upload-quadri / foto** then fails with "Foto piccole: n": do not merge yet. Either send a bigger photo (same title, it replaces the old one), or accept the small one on purpose: write `foto_piccola: sì` in its details file, or **sì** in the column "Foto piccola ok" of the library sheet, and upload again. An accepted small photo is still listed, marked `accettata`, and no longer fails the status. The setting is never stored on the painting. An `-HQ` photo that is too small is listed too; it can only be fixed by sending a better one.

If the archive has nothing for a painting that is for sale (a painting uploaded before 0.5.6-T4 and not sent again since), it has no zoom photo, the white wall zooms with the normal photo (D139), and the pull request warns "nessuna foto in archivio, zoom con la foto normale; carica {Titolo}-HQ.jpg per lo zoom completo". Send the photo again to fix it.

**`-HQ` only to replace the archived photo with a better one.** Upload it with the same title and the suffix `-HQ`: `Maiko-HQ.jpg` (or `Maiko_HQ.jpg`; the title is the first part, underscores are spaces, as in the file name above).

- It works for any painting, for sale or not. It always replaces the archived photo. If the painting is for sale after the upload it also becomes its zoom photo ("Foto HQ aggiornata"); if not, the pull request says "Foto in archivio aggiornata: …" and the site changes nothing.
- A title that matches no painting leaves the file in `uploads/inbox/` with the warning "foto HQ senza quadro corrispondente".
- Use the best photo you have: up to **6000 px** on the long side; **at least 3000 px** for a good zoom, below that it is listed under *Foto piccole*. Max 25 MiB; the site's zoom photo is cut to 15 MB (*Foto ad alta qualità*).
- An `-HQ` file never creates a painting or changes its number or fields; send it together with the painting or later.
- The artist will do this on the site in 0.7 (D86).

### Sostituire un quadro (D82)

To replace a painting's photo or details, upload a file with the **same title** (same name in the file name or `titolo:` in the details file). The Action updates that painting instead of adding a copy: it keeps its number, its place in the order and its published date, and the pull request table shows `aggiornato` in the **Azione** column (`nuovo` for new paintings). Fields you set in the new name or details file win; `anno`, a custom `alt`, the story, `stato`, `venduto_il`, `in_offerta` and `prezzo_visibile` stay as they were unless you set them. The sale status follows the new file name (D88): **to keep a painting for sale, the new file name must include `In_vendita`** (the price can be left out to keep the old one). Without it the painting goes back to "I miei quadri", the Action warns, and its zoom photo is removed from the site (D87; the archive keeps the original). The stored price stays in `index.md` and comes back when the painting is put on sale again, unless the new file name carries a price (D199). Two files with the same title in one upload: the last one wins, with a warning.

### Aggiornare solo i dettagli o la storia (D100)

To change a painting's details or "La mia storia" without sending the photo again, upload **only a `.txt` file** named after the painting's title (underscores stand for spaces). For example `La_musa_del_fotografo.txt`:

```
anno: 2021
---
Ho dipinto questa tela in una sera d'inverno...
```

The Action finds the painting with that title and changes only what the file sets: the keys it lists, and "La mia storia" when the file has a line with only `---` (an empty section clears the story; no `---` leaves the story as it is). The photo, number, place in the order and published date never change. The pull request table shows `testo` in the **Azione** column. A `.txt` whose title matches no painting stays in the inbox with a warning. A `.txt` uploaded together with an image of the same name is a normal replacement (D82). From 0.7 the artist will edit the story on the site (D98), and this way of updating text will no longer be needed.

## Libreria (foglio Excel)

Ilaria's whole collection is imported once with a **library sheet** (D182, D198): one `.xlsx` with one row per painting. Fields and column names are in `docs/content-model.md`.

1. Download `docs/libreria/libreria-quadri.xlsx` from the repository (open the file on GitHub, **Download raw file**), fill it in Excel, and keep its name or give it another one ending in `.xlsx`. The tab "Istruzioni" explains every column. Only **Foto** (the exact file name of the photo, with its extension) and **Titolo** are required; the other cells may stay empty, and the drop-down lists give the values `rettangolare` / `tondo` and `sì` / `no`.
2. On `arrivi`, upload **the sheet first**, then the photos (*Upload*, step 1). At most 100 files per upload, so send the photos in batches into the same `arrivi`: each push runs the Action again, processes the whole folder from scratch, and refreshes the **same** pull request, so everything ends in one pull request with stable numbers. Nothing is lost by uploading in several batches or in any order.
3. Review the pull request (title `Libreria: {n} quadri`) and merge it.

How the rows are used:

- Each row is matched to a photo in the inbox by the file name in **Foto**, ignoring letter case. The row's fields win over a file name in the `titolo-tecnica-misure` format, and a details `.txt` with the photo's base name still wins over the row.
- New paintings are numbered in **sheet order** (sheets in name order, then rows), after the highest number already on the site.
- A title already on the site **replaces that painting** (D82): same number, new photo and fields. Two rows with the same title: the last one wins, with a warning.
- A row without **Foto** or without **Titolo** is reported (`riga {n}: manca la foto` / `manca il titolo`) and skipped.
- A row whose photo is not in the inbox yet is left with the warning `riga {n}: foto «{foto}» non trovata, caricala e la riga verrà elaborata`. Upload the photo and it is processed on the next run.
- A photo the sheet does not name is left in the inbox with `foto non presente nel foglio, lasciata nella cartella`, for as long as a sheet is in the inbox. Without a sheet, every photo is a painting, as always.
- The sheet leaves the inbox only when **every row** has been processed; otherwise it stays, and the pull request says `Foglio {file}: {n} righe elaborate, {m} rimaste`. After the merge the sheet and the photos still waiting are put back on the new `arrivi`.
- A sheet that cannot be read (wrong file, no column "Foto" or "Titolo") stays in the inbox with a warning, and the photos are left aside. Excel's temporary `~$…` files are ignored.

## 3. What the Action does

On every push to `arrivi` (or `dev`) that touches `uploads/inbox/`:

- applies the photo's rotation and **removes all metadata** (GPS included); smaller images are never enlarged. Every painting's photo is stored as `originale.jpg` under 1 MB, and the photo as received is kept in the photo archive (see *L'archivio delle foto*): a painting that ends the run for sale gets `alta-qualita.<ext>` from it, and one that ends the run not for sale loses its `alta-qualita.*` (D87), after it has been archived if the archive had nothing;
- writes `content/quadri/<NN>-<slug>/originale.<jpg|png|webp>` and `index.md` (fields in `docs/content-model.md`), with `in_vendita` and `prezzo_eur` from the file name (`in_vendita: false` otherwise), `stato: disponibile` and today's date;
- on the first real upload, first deletes the placeholder paintings (D49, below) so numbering starts at 1;
- removes the processed files from `uploads/inbox/` (on `dev`; on `arrivi` they stay until the merge, and the pull request never contains a file from the inbox);
- writes the archived photos to the release `archivio-foto` while it runs, even before you merge the pull request; a photo that could not be saved there makes the status **upload-quadri / archivio** fail ("Foto non archiviate: n") and the warning "foto non salvata in archivio, rilancia l'Action" appears: do not merge, re-run the Action (the files are still in the inbox, so it repeats the same work);
- puts everything on the branch `upload/inbox` (recreated from the current `dev` on every run) and opens **one** pull request into `dev`, or refreshes the open one. A second upload before you merge just updates the same pull request, which is rebuilt from the whole inbox; numbering stays stable. For an upload on `arrivi` the pull request ends with a hidden line listing the files the run left in the inbox, which the Action reads after the merge (D194).

If the inbox has no processable image, any open `upload/inbox` pull request is closed and the branch deleted (for either branch); `arrivi` itself is never touched by this.

## 4. The pull request

- Title: `Nuovi quadri: <titolo>` for one painting, `Nuovi quadri: <n> dipinti` for several, `Libreria: <n> quadri` when a library sheet was read.
- Description: a first line that says how many paintings the run adds and how many it updates (`Aggiunge 2 dipinti`, `Aggiorna 1 dipinto`, `Aggiunge 1 dipinto e ne aggiorna 2`; a details file counts as an update), then a table (number, action, title, technique, size, shape, for sale, price, temporary, HQ, Archivio: `sì · {long side} px` when the photo reached the archive, `no` when it did not, `—` for a details file alone), a line "Rimossi N segnaposto (D49)" when placeholders were removed, a **Foto piccole** list when a photo is too small (D197), a line `Foglio <file>: <n> righe elaborate, <m> rimaste` for each library sheet, and an **Avvisi** list with every warning.
- Checks: because a pull request opened by an Action does not start the normal CI, the Action runs `astro check`, the build, the tests and the size guard itself on the pull request's head commit and reports them on it as **upload-quadri / check**, **build**, **test**, **sizes**, **archivio** and **foto** ("Foto piccole: n" while a small photo is not accepted on purpose, D197). The Cloudflare preview for the branch builds as usual. GitHub also lists a failed **CI** run with no jobs on every upload pull request, because the Action opened it; this is expected and can be ignored, the upload-quadri checks are the ones that count.
- The **Aggiorna CAP** workflow (`.github/workflows/aggiorna-cap.yml`, started by hand from the Actions tab about once a year, D134) opens its own pull request into `dev` with a refreshed `src/data/cap-it.json`; the same red, job-less **CI** run appears on it and can be ignored, the **aggiorna-cap / …** statuses are the ones that count.

Review it, then **Squash and merge**. For an upload on `arrivi`, the merge recreates `arrivi` from `dev` (see *What happens to `arrivi` after the merge*). For an upload on `dev`, the merge touches `uploads/inbox/` again; the Action runs once more, finds nothing to do, and deletes the branch if it is still there.

## 5. Fixing something afterwards

Edit `content/quadri/<NN>-<slug>/index.md` in a normal pull request into `dev` (a wrong title, year, shape, story…). The build validates it: an invalid field fails `astro build`. A manual edit that sets `in_vendita: true` builds **no** zoom photo (only the Action does): use a details file (`Titolo.txt` with `in_vendita: sì`) instead. To replace a photo, upload a file with the same title (*Sostituire un quadro*); no need to remove the old folder.

## One-time repository setting

The Action opens pull requests with the built-in `GITHUB_TOKEN`. This requires **Settings → Actions → General → Workflow permissions → Allow GitHub Actions to create and approve pull requests** to be ticked.

## Placeholder set (D49)

`node scripts/make-placeholder-uploads.mjs` regenerates the 8 placeholder paintings and their details files in `uploads/inbox/` (titles start with "Segnaposto · "). The first upload with real paintings **removes them by itself**: before numbering, the Action deletes every folder in `content/quadri/` whose `titolo` starts with "Segnaposto · ", so real numbering starts at 1 (D49). An empty inbox never removes them.
