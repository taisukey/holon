# CSV形式

- 列は `id, parent, name, value, img, href, note` です。ヘッダー行は
  任意で、先頭行のセルのうち2つ以上が既知の列名に合えばヘッダーとして
  数えます。ヘッダー名は緩く照合し（大文字小文字、空白、`_` と `-` を
  無視）、列ごとに別名を受け付けます——id: `id`／`code`、parent:
  `parent`／`parent_id`、name: `name`／`label`／`title`、value:
  `value`／`qty`／`quantity`／`count`／`weight`、img:
  `img`／`image`／`photo`／`picture`、href: `href`／`url`／`link`、
  note: `note`／`notes`／`memo`。ヘッダーが無ければ、列は上の順序で
  位置により決まります。
- UTF-8 のバイト順マークは取り除きます。引用符で囲まれたセルと
  CRLF に対応し、空行は飛ばします。
- 使えない物は落とさず、報告します：重複した id、親の循環（自分自身を
  親とする行を含む）、id 列の無いヘッダー、負の数または数でない葉の
  値は、すべてエラーになります。
