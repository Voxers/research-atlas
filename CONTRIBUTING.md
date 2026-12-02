# Adding to the atlas

## Without GitHub experience

Open an issue with the **New entry for the atlas** form. A maintainer turns it into a file.

## In the repository

1. **Photos.** Add them to `assets/photos/` as JPEG, at most about 1600 px on the long side. Use simple file names (letters, digits, `-`, `_`).
2. **Entry.** Copy `data/entries/_template.json` to `data/entries/<short-name>.json`. The file name becomes the entry’s id and link (`…/#short-name`), so use only `a-z`, `0-9` and hyphens.
3. **Fields.**
   - `eventId` is the file name of an event in `data/events/` (without `.json`). For a new event, copy `data/events/_template.json` first. Events are sorted by `sort` (YYYY-MM-DD), newest first.
   - `venue` groups entries within an event, for example `DocLab exhibition` or `Screenings`.
   - `q` takes one or more of `story`, `audience`, `ethics`.
   - `strategies` takes file names from `data/strategies/`.
   - Links must start with `https://`.
4. **New design strategy.** Add a file to `data/strategies/` with `title`, `body`, `q` and `order`.
5. **Pull request.** Open a pull request. The workflow checks the data (missing photos, unknown events or strategies, broken JSON) before anything is published.

## Rights and consent

The site is public. Only add photos you took yourself or may share. Leave out anything that identifies participants without their consent, and leave out internal contact details.
