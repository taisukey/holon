# CSV format

- Columns are `id, parent, name, value, img, href, note`. A header
  row is optional: the first row counts as a header when at least
  two of its cells match a known column name. Header names are
  matched loosely (case, spaces, `_` and `-` ignored), and each
  column accepts aliases — id: `id`/`code`; parent:
  `parent`/`parent_id`; name: `name`/`label`/`title`; value:
  `value`/`qty`/`quantity`/`count`/`weight`; img:
  `img`/`image`/`photo`/`picture`; href: `href`/`url`/`link`; note:
  `note`/`notes`/`memo`. Without a header, columns are positional
  in the order above.
- A UTF-8 byte order mark is stripped; quoted cells and CRLF are
  handled; blank lines are skipped.
- What cannot be used is reported, not dropped: a duplicate id, a
  parent cycle (including a row that is its own parent), a header
  with no id column, and a leaf value that is negative or not a
  number all throw an error.
