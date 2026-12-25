// 式評価・文字列・算術・型変換（Expressions, Strings & Conversion）
// 検証：Polars 1.43.2（実行）・Snowpark Python SDK 1.54.0（静的検証）。2026-08-24 独立検証。
import type { Entry } from '../types';

export const expressionsEntries: Entry[] = [
  {
    slug: 'when-otherwise',
    title: 'when / otherwise',
    category: 'expressions',
    summary: '条件に応じて異なる値を返します（複数分岐の条件式）。',
    snowparkCode:
      'when(col("age") < 18, lit("minor")).when(col("age") < 65, lit("adult")).otherwise(lit("senior"))',
    polarsCode:
      'pl.when(pl.col("age") < 18).then(pl.lit("minor")).when(pl.col("age") < 65).then(pl.lit("adult")).otherwise(pl.lit("senior"))',
    difference:
      'SnowparkはSQLの`CASE WHEN ... THEN ... ELSE ... END`に直結します。Polarsは`when().then()`をペアで繰り返しチェーンし、最後に`otherwise()`で結ぶ構造です。3段階の分岐を両方で実行して確認したところ、同じ結果になります。',
    pitfall:
      'Polarsの`when()`は条件を渡すだけで、合致したときの値は必ず続けて`.then()`で指定する必要があります。Snowparkの`when(condition, value)`のように条件と値を1回の呼び出しにまとめる書き方はPolarsにはありません。`.then()`を忘れると式が未完成のままになります。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.when',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.when.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.43.2',
      snowparkSdkVersion: '1.54.0',
      date: '2026-08-24',
    },
  },
  {
    slug: 'iff',
    title: 'iff',
    category: 'expressions',
    summary: '条件が真か偽かで2つの値のどちらかを返します（2分岐専用のショートカット）。',
    snowparkCode: 'iff(col("score") >= 80, lit("PASS"), lit("FAIL"))',
    polarsCode: 'pl.when(pl.col("score") >= 80).then(pl.lit("PASS")).otherwise(pl.lit("FAIL"))',
    difference:
      'SnowparkはSnowflake固有の`IFF(cond, v1, v2)`関数に直結する専用の呼び出しを持ちます。Polarsには2分岐専用の独立した関数は無く、`when().then().otherwise()`で同じことを表します。実行して確認したところ結果は同じです。',
    pitfall:
      '`iff`はSnowpark（というよりSnowflake SQL）だけにある省略記法で、Polarsに直訳できる同名の関数は存在しません。3分岐以上に増えたときは、Snowpark側もどのみち`when().when().otherwise()`の形に切り替える必要があるので、最初から`when/otherwise`（前項）に統一して書いておくと両API間の差が小さくなります。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.iff',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.when.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.43.2',
      snowparkSdkVersion: '1.54.0',
      date: '2026-08-24',
    },
  },
  {
    slug: 'is-null',
    title: 'is_null / is_not_null',
    category: 'expressions',
    summary: '値がNULL（欠損）かどうかを判定します。',
    snowparkCode: 'col("email").is_null()\ncol("email").is_not_null()',
    polarsCode: 'pl.col("email").is_null()\npl.col("email").is_not_null()',
    difference:
      'SnowparkはSQLの`IS NULL`/`IS NOT NULL`に変換されます。Polarsは各要素ごとに真偽値のマスクを生成します。メソッド名・挙動ともほぼ同一で、両API間で最も差の少ないメソッドの1つです。',
    pitfall:
      '判定結果はどちらもブール値の列であって、NULLを取り除く操作そのものではありません。実際に行を絞り込みたいときは、この式を`filter`（[絞り込みのページ](/filter/)）と組み合わせる必要があります。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.Column.is_null',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.is_null.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.43.2',
      snowparkSdkVersion: '1.54.0',
      date: '2026-08-24',
    },
  },
  {
    slug: 'coalesce',
    title: 'coalesce',
    category: 'expressions',
    summary: '複数の列を左から順に見て、最初に見つかったNULLでない値を返します。',
    snowparkCode: 'coalesce(col("mobile"), col("home"), col("email"))',
    polarsCode: 'pl.coalesce(["mobile", "home", "email"])',
    difference:
      'SnowparkはSQLの`COALESCE(...)`をそのまま生成します。Polarsも`pl.coalesce`という名前で同じ機能を提供しています。実行して確認したところ、優先順位（先に書いた列が優先）も含めて同じ挙動になります。',
    pitfall:
      '引数の渡し方が異なります。Snowparkは列を可変長引数としてそのまま並べるのに対し、Polarsはリストにまとめて渡します。列数を動的に変えるコードを書くとき、Snowpark側は`*columns`のようなアンパック、Polars側はリストをそのまま渡す形になります。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.coalesce',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.coalesce.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.43.2',
      snowparkSdkVersion: '1.54.0',
      date: '2026-08-24',
    },
  },
  {
    slug: 'cast',
    title: 'cast',
    category: 'expressions',
    summary: '列の型を別の型に変換します。',
    snowparkCode: 'col("id").cast(IntegerType())',
    polarsCode: 'pl.col("id").cast(pl.Int32)',
    difference:
      'SnowparkはSQLの`CAST(id AS INTEGER)`に変換されます。Polarsは内部のArrow型を指定した型へ変換します。',
    pitfall:
      '**変換できない値があったときの既定の挙動が違います**。実行して確認したところ、Polarsで文字列`"abc"`を整数へキャストしようとすると既定（`strict=True`）では例外`InvalidOperationError`になります。`cast(pl.Int32, strict=False)`を指定すると、変換できない値だけが`null`になり処理は止まりません。Snowflakeの`CAST`は変換できない値があるとエラーになり、NULLにしたいときは`col("id").try_cast(IntegerType())`を使います（`TRY_CAST`は元が文字列の場合向け）。**どちらのAPIでも「失敗時にエラーにするかnullにするか」を明示的に決めて書く**必要があります。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.Column.cast',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.cast.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.43.2',
      snowparkSdkVersion: '1.60.0',
      date: '2026-12-25',
    },
  },
  {
    slug: 'substring',
    title: 'substring',
    category: 'expressions',
    summary: '文字列の一部を指定した位置から切り出します。',
    snowparkCode: 'substring(col("full_code"), 1, 3)  # 1文字目から3文字',
    polarsCode: 'pl.col("full_code").str.slice(0, 3)  # 0文字目から3文字',
    difference: 'SnowparkはSQLの`SUBSTRING(full_code, 1, 3)`に変換されます。Polarsは`.str`名前空間の`slice()`メソッドを使います。',
    pitfall:
      '**インデックスの基点が違います＝このカテゴリで最も間違いやすい**。SQLに準拠するSnowparkの文字位置は**1ベース**（先頭文字が1）。Polarsの`str.slice`は**0ベース**（先頭文字が0）。実行して確認したところ、同じ「先頭3文字を取り出す」つもりでも、Snowpark側は`substring(col, 1, 3)`、Polars側は`str.slice(0, 3)`と開始位置の数字が1つずれます。数字をそのまま置き換えて移植すると、片方の文字がずれた結果になります。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.substring',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.str.slice.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.43.2',
      snowparkSdkVersion: '1.54.0',
      date: '2026-08-24',
    },
  },
  {
    slug: 'concat',
    title: 'concat（文字列連結）',
    category: 'expressions',
    summary: '複数の列・文字列を1つにつなげます。',
    snowparkCode: 'concat(col("first_name"), lit(" "), col("last_name"))',
    polarsCode: 'pl.concat_str([pl.col("first_name"), pl.lit(" "), pl.col("last_name")])',
    difference: 'SnowparkはSQLの`CONCAT(...)`関数に変換されます。Polarsは`pl.concat_str`関数で複数の式を1つの文字列にまとめます。',
    pitfall:
      '関数名が紛らわしいです。Polarsには行を縦に連結する`pl.concat`という別の関数（[結合・集合演算のページ](/union/)で使ったもの）が存在し、文字列を横につなげたいときは名前の似た**別の関数`concat_str`**を使う必要があります。`pl.concat`をそのまま文字列連結に使おうとすると、意図と違う「テーブルの連結」に使われてしまいます。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.concat',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.concat_str.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.43.2',
      snowparkSdkVersion: '1.54.0',
      date: '2026-08-24',
    },
  },
  {
    slug: 'upper-lower',
    title: 'upper / lower',
    category: 'expressions',
    summary: '文字列を大文字・小文字に統一します。',
    snowparkCode: 'upper(col("name"))\nlower(col("name"))',
    polarsCode: 'pl.col("name").str.to_uppercase()\npl.col("name").str.to_lowercase()',
    difference:
      'SnowparkはSQLの`UPPER`/`LOWER`関数に変換されます。Polarsは`.str`名前空間の`to_uppercase()`/`to_lowercase()`を使います。実行して確認したところ、ASCII文字列では同じ結果になります。',
    pitfall:
      'Polars側はメソッド名が長く、`.str`名前空間を経由し忘れると（例：`pl.col("name").upper()`）存在しないメソッドとしてエラーになります。文字列操作はすべて`.str.`を挟む、とルール化しておくと移植時の迷いが減ります。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.upper',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.str.to_uppercase.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-27',
    },
  },
  {
    slug: 'trim',
    title: 'trim / ltrim / rtrim',
    category: 'expressions',
    summary: '文字列の前後にある空白（または指定した文字）を取り除きます。',
    snowparkCode: 'trim(col("name"))  # 両端\nltrim(col("name"))  # 左端のみ\nrtrim(col("name"))  # 右端のみ',
    polarsCode:
      'pl.col("name").str.strip_chars()  # 両端\npl.col("name").str.strip_chars_start()  # 左端のみ\npl.col("name").str.strip_chars_end()  # 右端のみ',
    difference:
      'Snowparkの`trim`はSQLの`TRIM`にそのまま対応し、第2引数を省略すると**半角スペースだけ**を取り除きます（タブや改行は残ります）。Polarsの`strip_chars`系は、引数を省略するとタブや改行を含む空白文字全般を取り除きます。`"  Alice  "`のように半角スペースだけの場合は、両方とも`"Alice"`になります。',
    pitfall:
      '名前の対応が1対1ではありません。Snowparkは`trim`/`ltrim`/`rtrim`の3関数だが、Polarsは`strip_chars`/`strip_chars_start`/`strip_chars_end`と、両端・開始・終了を表す語が異なります（`l`/`r`ではなく`start`/`end`）。SnowparkのコードをPolarsへ機械的にリネームするだけでは対応しません。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.trim',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.str.strip_chars.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.43.2',
      snowparkSdkVersion: '1.60.0',
      date: '2026-12-25',
    },
  },
  {
    slug: 'to-date',
    title: 'to_date',
    category: 'expressions',
    summary: '文字列を日付型に変換します。',
    snowparkCode: 'to_date(col("date_str"), "YYYY-MM-DD")',
    polarsCode: 'pl.col("date_str").str.to_date("%Y-%m-%d")',
    difference:
      'どちらも文字列を日付型へ明示的にパースする関数だが、フォーマット指定の記法が違います。Snowpark（Snowflake SQL）は`YYYY-MM-DD`のような独自のフォーマットトークンを使います。Polarsは標準Cライブラリの`strftime`と同じ`%Y-%m-%d`記法を使います。`"2026-01-15"`を実行して確認したところ、どちらも同じ日付になります。',
    pitfall:
      'フォーマット文字列をそのままコピーすると動きません。`YYYY-MM-DD`（Snowflake記法）をPolarsにそのまま渡すと、`%`から始まらないトークンとして解釈されず、パースに失敗するか意図しない結果になります。移行時は必ずフォーマット文字列自体も書き換える必要があります。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.to_date',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.str.to_date.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-27',
    },
  },
  {
    slug: 'date-trunc',
    title: 'date_trunc',
    category: 'expressions',
    summary: '日付・時刻を指定した単位（月・年など）で切り捨てます。',
    snowparkCode: 'date_trunc("month", col("order_date"))',
    polarsCode: 'pl.col("order_date").dt.truncate("1mo")',
    difference:
      'Snowparkは第1引数に`"month"`のような単位名を文字列で渡します。Polarsの`dt.truncate`は`"1mo"`のような「数量+単位」のインターバル文字列を渡す設計で、月の途中の日付を実行して確認したところ、どちらも月初の日付に切り捨てられます。',
    pitfall:
      '単位の書き方が違います。Snowparkは`"month"`・`"year"`のような英単語をそのまま書くが、Polarsは`"1mo"`（1か月）・`"1y"`（1年）のように**数量を省略できない**インターバル記法を使います。`"month"`をそのままPolarsに渡すと単位として認識されずエラーになります。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.date_trunc',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.dt.truncate.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-27',
    },
  },
  {
    slug: 'datediff',
    title: 'datediff',
    category: 'expressions',
    summary: '2つの日付・時刻の差を、指定した単位（日数など）で求めます。',
    snowparkCode: 'datediff("day", col("start_date"), col("end_date"))',
    polarsCode: '(pl.col("end_date") - pl.col("start_date")).dt.total_days()',
    difference:
      'Snowparkは`datediff(単位, 開始, 終了)`という専用の関数を1回呼ぶだけで済みます。Polarsには同名の専用関数が無く、**日付列同士を引き算してDuration型にしてから**、`.dt.total_days()`のようなメソッドで単位を取り出す2段階の書き方になります。14日差のデータで実行して確認したところ、どちらも`14`になります。',
    pitfall:
      'Polars側は「引き算してから単位を取り出す」という考え方の違いを理解していないと、`datediff`に相当する関数を探して見つからずに詰まります。日数以外の単位（時間・分）が欲しいときは`.dt.total_days()`の部分を`.dt.total_hours()`・`.dt.total_minutes()`に差し替えます。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.datediff',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.dt.total_days.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-27',
    },
  },
  {
    slug: 'dateadd',
    title: 'dateadd',
    category: 'expressions',
    summary: '日付・時刻に一定期間を加算（または減算）します。',
    snowparkCode: 'dateadd("day", lit(10), col("order_date"))',
    polarsCode: 'pl.col("order_date").dt.offset_by("10d")',
    difference:
      'Snowparkは`dateadd(単位, 加算量, 対象)`という順序の引数を取ります。Polarsの`dt.offset_by`は`"10d"`（10日）のように加算量と単位を1つの文字列にまとめて渡します。10日加算を実行して確認したところ、どちらも同じ結果の日付になります。',
    pitfall:
      '減算したいときの書き方が違います。Snowparkは加算量に負の数（例：`lit(-10)`）を渡します。Polarsの`dt.offset_by`は文字列の先頭にマイナス記号を付けます（例：`"-10d"`）。数値の符号を反転させるだけでは移植できず、文字列の組み立て方を変える必要があります。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.dateadd',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.dt.offset_by.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-27',
    },
  },
  {
    slug: 'round',
    title: 'round',
    category: 'expressions',
    summary: '数値を指定した桁数で四捨五入します。',
    snowparkCode: 'round(col("amount"), 1)',
    polarsCode: 'pl.col("amount").round(1)',
    difference:
      'どちらも「対象の列」「小数点以下の桁数」という同じ形の引数を取る、両API間で最も差の小さい関数の1つです。`12.345`を小数点1桁に丸めて実行して確認したところ、どちらも`12.3`になりました（Polars は偶数への丸め＝銀行丸め、Snowflake は既定で0から遠い側への丸めなので、ちょうど0.5の境界値では結果が変わることがある）。',
    pitfall:
      '桁数を省略したときの既定値（0＝整数に丸める）は共通だが、**境界値（ちょうど0.5の場合）の丸め方向はライブラリによって違います**。Snowflake の ROUND はセッション設定ではなく引数 rounding_mode で決まり、既定は HALF_AWAY_FROM_ZERO（0から遠い側へ）です。金額計算など丸め方向が結果に影響する場面では、実際の値で境界ケースを個別に検証してください。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.round',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.round.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-27',
    },
  },
  {
    slug: 'regexp-replace',
    title: 'regexp_replace',
    category: 'expressions',
    summary: '正規表現にマッチした部分を別の文字列に置き換えます。',
    snowparkCode: 'regexp_replace(col("name"), \'\\s+\', \'\')',
    polarsCode: 'pl.col("name").str.replace_all(r"\\s+", "")',
    difference:
      'Snowparkは第1引数に対象列、第2引数に正規表現パターン、第3引数（省略可・既定は空文字）に置換後の文字列を渡します。Polarsの`str.replace_all`もパターンと置換文字列を渡す形は同じです。空白文字（`\\s+`）を除去するコードを実行して確認したところ、どちらも同じ結果になります。',
    pitfall:
      '正規表現の方言は同じではありません（SnowflakeはPOSIX ERE系に`\\d`などを加えた記法で非貪欲の`*?`は使えず、PolarsはRustの`regex`クレートの記法です）。また、**Polarsの`str.replace_all`は既定で正規表現として解釈する**一方、リテラル文字列として置換したいだけの場合は`literal=True`を明示しないと、パターン中の`.`や`(`のような正規表現の特殊文字が意図せずマッチしてしまいます。単純な文字列置換のつもりで特殊文字を含む文字列を渡すと、Snowpark側・Polars側どちらでも同じ落とし穴になります。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.regexp_replace',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.str.replace_all.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.43.2',
      snowparkSdkVersion: '1.60.0',
      date: '2026-12-25',
    },
  },
  {
    slug: 'split',
    title: 'split',
    category: 'expressions',
    summary: '文字列を区切り文字で分割し、配列（リスト）にします。',
    snowparkCode: 'split(col("tags"), lit(","))',
    polarsCode: 'pl.col("tags").str.split(",")',
    difference:
      'Snowparkの`split`はSQLの`SPLIT`関数を呼び出し、結果はSnowflakeのARRAY型（Variant配列）になります。Polarsの`str.split`は結果がPolars独自のList型になります。`"a,b,c"`を実行して確認したところ、どちらも3要素の配列/リストに分割されます。',
    pitfall:
      '分割後の型が違うため、後続の操作方法も変わります。Snowflake側のARRAY型は`GET`やLateral Flattenで要素を取り出すのに対し、Polarsは`.list`名前空間（例：`.list.get(0)`）で要素を取り出します。「配列になった後どう扱うか」の作法が別物である点に注意してください。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.split',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.str.split.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-27',
    },
  },
  {
    slug: 'md5',
    title: 'md5 / sha2',
    category: 'expressions',
    summary: '文字列からハッシュ値を計算します（重複検知・疑似的な主キー生成などに使います）。',
    snowparkCode: 'md5(col("name"))\nsha2(col("name"), 256)',
    polarsCode: 'pl.col("name").hash()  # MD5/SHA2そのものではない点に注意（本文参照）',
    difference:
      'Snowparkの`md5`・`sha2`はSQLの標準的な暗号学的ハッシュ関数（MD5・SHA-256等）をそのまま呼び出します。**Polarsには同名のMD5/SHA2関数がありません**。最も近いのは`.hash()`だが、これはPolars独自の高速ハッシュで、暗号学的ハッシュ関数ではなく（Polarsのバージョンが変わると値が変わることもあります）、Snowflake側のMD5/SHA2とは全く異なる値になります。実行して確認したところ、`.hash()`の戻り値はSnowflakeのMD5とは桁数もアルゴリズムも異なる64bit整数になります。',
    pitfall:
      '**「同じ入力から同じハッシュ値が欲しい」という目的が同じでも、Snowpark側とPolars側で同じ値にはなりません**。他システム（Snowflake側でMD5計算したテーブル等）と突き合わせるためにハッシュ値を使う場合、Polars側で`.hash()`を使うとキーが一致せず突き合わせが失敗します。真にMD5/SHA2互換の値が必要な場合は、Python標準の`hashlib`モジュールを行ごとに適用する（`map_elements`等）必要があり、Polarsのベクトル化された高速処理の恩恵を受けにくくなる点も踏まえて設計してください。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.md5',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.hash.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.43.2',
      snowparkSdkVersion: '1.60.0',
      date: '2026-12-25',
    },
  },
  {
    slug: 'length',
    title: 'length',
    category: 'expressions',
    summary: '文字列の長さ（文字数）を求めます。',
    snowparkCode: 'length(col("name"))',
    polarsCode: 'pl.col("name").str.len_chars()',
    difference:
      'どちらも既定で**文字数**を返します。Snowflake公式ドキュメントは「UTF-8文字は1文字としてカウントする」と明記しており、実行して確認したところ「こんにちは」（5文字）はSnowpark・Polarsとも`5`になります（バイト数ではない）。',
    pitfall:
      'Polarsには**バイト数**を返す別のメソッド`str.len_bytes()`が存在し、名前が紛らわしいです。実行して確認したところ「こんにちは」は`len_bytes()`だと`15`（UTF-8で1文字3バイト×5）になります。日本語を含む文字列で誤って`len_bytes()`を使うと、Snowflake側の`LENGTH`（文字数）とは異なる大きな数値になります。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.length',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.str.len_chars.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-29',
    },
  },
  {
    slug: 'contains',
    title: 'contains',
    category: 'expressions',
    summary: '文字列に指定した部分文字列が含まれているかを判定します。',
    snowparkCode: 'contains(col("url"), lit("3.0"))',
    polarsCode: 'pl.col("url").str.contains("3.0", literal=True)',
    difference:
      'SnowparkはSQLの`CONTAINS(col, substr)`に変換され、常に**リテラル（そのままの文字列）検索**です。一方Polarsの`str.contains()`は**既定で正規表現として解釈する**という違いがあります。',
    pitfall:
      '**検索文字列に`.`や`(`などの正規表現記号が含まれると、Polars側だけ意図しないマッチが起きます**。実行して確認したところ、`"v3.0 release"`で`3.0`を探すと、Snowparkの`contains`相当（リテラル）は`"v3X0 release"`にはマッチしないが、Polarsの`str.contains("3.0")`は`.`を「任意の1文字」として解釈するため`"v3X0"`にもマッチしてしまいます。Snowparkの`contains`をそのまま移植するなら、Polars側は`literal=True`を明示する必要があります。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.contains',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.str.contains.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-29',
    },
  },
  {
    slug: 'startswith-endswith',
    title: 'startswith / endswith',
    category: 'expressions',
    summary: '文字列が指定した文字列で始まる／終わるかを判定します。',
    snowparkCode: 'startswith(col("code"), lit("JP-"))\nendswith(col("code"), lit("-01"))',
    polarsCode: 'pl.col("code").str.starts_with("JP-")\npl.col("code").str.ends_with("-01")',
    difference:
      'Snowparkは`startswith(col, str)`/`endswith(col, str)`という2引数の関数です。Polarsは`.str`名前空間のメソッドとして列に対して呼ぶ形です。`contains`と異なり、**どちらのAPIも常にリテラル一致**で正規表現としては解釈されません（実行して確認）。',
    pitfall:
      '`contains`のような`literal`引数はPolars側に存在しません（そもそも正規表現モードを持たないため）。`contains`と同じ感覚で`literal=True`を付けようとするとエラーになる点に注意してください。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.startswith',
    polarsDocUrl:
      'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.str.starts_with.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-29',
    },
  },
  {
    slug: 'replace',
    title: 'replace（文字列の置き換え）',
    category: 'expressions',
    summary: '文字列中の一致した部分を、別の文字列に置き換えます（正規表現ではない単純一致）。',
    snowparkCode: 'replace(col("phone"), lit("-"), lit(""))',
    polarsCode: 'pl.col("phone").str.replace_all("-", "", literal=True)',
    difference:
      'Snowparkの`replace`はSQLの`REPLACE`に変換され、**リテラル一致**で全ての出現を置き換えます。Polars側は`replace`（最初の1件のみ）と`replace_all`（全件）でメソッドが分かれており、`regexp_replace`のページと同様に**既定は正規表現モード**なので、`literal=True`を付けて動作を揃える必要があります。',
    pitfall:
      '**置換後の文字列（第3引数）を省略したときの挙動が違います**。Snowflake公式ドキュメントは「省略時、または空文字列のときは一致箇所を単純に削除する」と明記しており、`replace(col, pattern)`だけでも動きます。一方Polarsの`str.replace_all(pattern, value, ...)`は**`value`が必須の位置引数**で省略できない＝削除したいだけでも`""`を明示的に渡す必要があります。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.replace',
    polarsDocUrl:
      'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.str.replace_all.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-29',
    },
  },
  {
    slug: 'abs-ceil-floor',
    title: 'abs / ceil / floor',
    category: 'expressions',
    summary: '絶対値、切り上げ、切り下げを求める基本的な数値関数です。',
    snowparkCode: 'abs(col("amount"))\nceil(col("amount"))\nfloor(col("amount"))',
    polarsCode: 'pl.col("amount").abs()\npl.col("amount").ceil()\npl.col("amount").floor()',
    difference:
      'いずれも標準的な数学の定義どおりで、両API間の差がほぼ無い関数群です。実行して確認したところ`-3.7`は`abs`で`3.7`、`ceil`で`-3.0`（0に近い方向）、`floor`で`-4.0`（負の無限大方向）と、符号付きの値でも両者一致します。',
    pitfall:
      '`ceil`/`floor`は「0に近づける」のではなく「値が大きくなる／小さくなる」方向に丸める点に注意してください（`-3.7`の`ceil`は`-3`であって`-4`ではありません）。これは両APIで共通の仕様だが、四捨五入の`round`（[roundのページ](/round/)）と混同しやすいです。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.abs',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.abs.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-29',
    },
  },
  {
    slug: 'greatest-least',
    title: 'greatest / least',
    category: 'expressions',
    summary: '複数の列を横に比較し、行ごとの最大値・最小値を求めます。',
    snowparkCode: 'greatest(col("q1"), col("q2"), col("q3"))\nleast(col("q1"), col("q2"), col("q3"))',
    polarsCode: 'pl.max_horizontal("q1", "q2", "q3")\npl.min_horizontal("q1", "q2", "q3")',
    difference:
      'Snowparkの`greatest`/`least`はSQLの同名関数に変換される複数列の可変長引数関数です。Polarsには同名の関数が無く、`pl.max_horizontal`/`pl.min_horizontal`という「横方向（行ごと）の集約」専用の関数を使います（`max`/`min`は列方向の集約に使われるため名前が分かれています）。',
    pitfall:
      '**NULLの扱いが正反対**。Snowflake公式ドキュメントは「GREATESTは引数のいずれかがNULLならNULLを返す」と明記しています（NULLを無視したい場合は別関数`GREATEST_IGNORE_NULLS`を使います）。一方、実行して確認したところPolarsの`max_horizontal`/`min_horizontal`は**既定でNULLを無視し、NULLでない値の中から最大・最小を返します**（`[1, None, 3]`と`[5, 2, None]`の行ごと`max_horizontal`は`[5, 2, 3]`になり、2行目・3行目もNULLになりません）。移植すると欠損データの扱いが逆転するので要注意です。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.greatest',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.max_horizontal.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-29',
    },
  },
  {
    slug: 'date-parts',
    title: 'year / month / dayofmonth',
    category: 'expressions',
    summary: '日付・時刻から年・月・日の値だけを取り出します。',
    snowparkCode: 'year(col("order_date"))\nmonth(col("order_date"))\ndayofmonth(col("order_date"))',
    polarsCode: 'pl.col("order_date").dt.year()\npl.col("order_date").dt.month()\npl.col("order_date").dt.day()',
    difference:
      '構造は同じ（対象の日付列から整数を取り出す）だが、**「日」を表す関数名が違います**。Snowparkは`dayofmonth`、Polarsは`.dt.day()`です。`2026-03-15`を実行して確認したところ、どちらも`year=2026, month=3, day=15`で一致します。',
    pitfall:
      'Snowparkには`dayofmonth`の他に`dayofweek`（曜日）・`dayofyear`（年内通算日）という紛らわしい類似関数が並んでいます。Polars側も`.dt.weekday()`・`.dt.ordinal_day()`と対応する関数名が違うので、**「day」を含む名前だけを頼りに機械的に対応させると取り違えます**。どの「日」を取りたいかを毎回確認してから名前を選んでください。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.dayofmonth',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.dt.day.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-29',
    },
  },
  {
    slug: 'lpad-rpad',
    title: 'lpad / rpad',
    category: 'expressions',
    summary: '文字列の左側・右側を指定した文字で埋め、一定の長さに揃えます。',
    snowparkCode: 'lpad(col("code"), 10, lit("0"))\nrpad(col("code"), 10, lit("*"))',
    polarsCode: 'pl.col("code").str.pad_start(10, "0")\npl.col("code").str.pad_end(10, "*")',
    difference:
      'どちらも「対象の長さになるまで指定した文字で埋める」という同じ目的の関数で、名前の対応も分かりやすいです（`lpad`↔`pad_start`、`rpad`↔`pad_end`）。指定長より短い文字列を実行して確認したところ、結果は一致します。',
    pitfall:
      '**対象の文字列が既に指定長より長い場合の挙動が違います**。Snowflake公式ドキュメントは「baseがlength_exprより長い場合、length_exprの長さまで切り詰められる」と明記しており、実際`"Twelve Dollars"`を10文字で`lpad`すると`"Twelve Dol"`に切り詰められます。一方、実行して確認したところPolarsの`str.pad_start`/`str.pad_end`は**指定長より長い文字列を切り詰めず、元の文字列のまま返します**（`"Twelve Dollars"`は10指定でもそのまま14文字で返ります）。固定長カラムの生成など長さの上限を保証したい処理をそのまま移植すると、Polars側だけ長さが揃いません。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.lpad',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.str.pad_start.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-29',
    },
  },
  {
    slug: 'initcap',
    title: 'initcap',
    category: 'expressions',
    summary: '各単語の先頭だけを大文字にし、残りを小文字にします（タイトルケース化）。',
    snowparkCode: 'initcap(col("name"))  # "JOHN SMITH" → "John Smith"',
    polarsCode: 'pl.col("name").str.to_titlecase()  # "JOHN SMITH" → "John Smith"',
    difference:
      'Snowflake公式ドキュメントは「各単語の先頭文字を大文字に、それ以降の文字は小文字にする」と明記しており、`"OVER the River"`→`"Over The River"`という例まで示しています。実行して確認したところ、Polarsの`str.to_titlecase()`も`"JOHN SMITH"`→`"John Smith"`と**残りの文字を小文字化する点まで一致します**（先頭だけ大文字化して残りをそのまま残す動作ではありません）。',
    pitfall:
      '**単語の区切り方の細かな仕様（ハイフンやアポストロフィを区切りとして扱うか等）はライブラリごとの実装依存**で、両者が完全に一致する保証はありません。姓名やハイフン入りの固有名詞など、区切りの扱いが結果に影響しうるデータでは、想定どおりの区切りになっているかを実データで確認してください。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.initcap',
    polarsDocUrl:
      'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.str.to_titlecase.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-30',
    },
  },
  {
    slug: 'current-date-timestamp',
    title: 'current_date / current_timestamp',
    category: 'expressions',
    summary: '現在の日付・日時を取得します。',
    snowparkCode: 'df.with_column("today", current_date())',
    polarsCode: 'import datetime\ndf.with_columns(pl.lit(datetime.date.today()).alias("today"))',
    difference:
      '**「いつ評価されるか」という設計思想そのものが違います**。Snowparkの`current_date()`はSQLの`CURRENT_DATE`に変換され、**クエリがSnowflakeサーバー上で実行された瞬間**の日付になります（DataFrameを組み立てた時点ではなく、`collect()`等でアクションが起きた時点）。Polarsには「サーバー側で評価される現在時刻」という概念自体が無く、Python側で`datetime.date.today()`を呼んだ**その瞬間の値をリテラルとして埋め込みます**。',
    pitfall:
      '**長時間実行されるパイプラインで結果が変わりうる**。Snowpark側は`collect()`のタイミングまで評価が遅延されるため、DataFrameを組み立ててから実際にアクションを呼ぶまでに日付が変わると（深夜バッチ等）、当初想定した日付と異なる値になることがあります。Polars側はコードを実行したPython側の時刻でその場で確定するため、後続の重い処理に時間がかかっても日付は変わりません。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.current_date',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.lit.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-30',
    },
  },
  {
    slug: 'array-contains',
    title: 'array_contains',
    category: 'expressions',
    summary: '配列の中に指定した値が含まれているかを判定します。',
    snowparkCode: 'array_contains(lit("a"), col("tags"))  # 値が先、配列が後',
    polarsCode: 'pl.col("tags").list.contains("a")  # 配列（列）が先、値が後',
    difference:
      '目的は同じ（配列に値が含まれるか）だが、**引数の順序がAPI間で逆です**。Snowparkの`array_contains(variant, array)`は「探したい値」が第1引数、「対象の配列」が第2引数です（`inspect.signature`で実機確認）。Polarsは対象の配列列に対して`.list.contains(値)`と呼ぶメソッド形式なので、配列側が先に来ます。',
    pitfall:
      '**引数の順序を逆に書くと静かに間違った結果になりやすいです**（両方とも列やリテラルを渡せてしまうため、型エラーで気づけないことがあります）。Snowparkのコードをそのまま「引数を並べ替えるだけ」でPolarsに移植する際、この1件だけ順序が逆転している点を見落としやすいです。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.array_contains',
    polarsDocUrl:
      'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.list.contains.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-30',
    },
  },
  {
    slug: 'parse-json-object-construct',
    title: 'parse_json / object_construct',
    category: 'expressions',
    summary: '文字列をJSON（半構造化データ）として解釈します／複数の値からJSONオブジェクトを組み立てます。',
    snowparkCode: 'parse_json(col("raw_json"))\nobject_construct(lit("name"), col("name"), lit("age"), col("age"))',
    polarsCode:
      'pl.col("raw_json").str.json_decode(pl.Struct({"a": pl.Int64, "b": pl.Utf8}))\npl.struct(["name", "age"]).alias("obj")',
    difference:
      '**データモデルの前提が根本的に異なります**。SnowflakeのVARIANT型は**スキーマレス**で、`parse_json`は行ごとに異なる構造のJSONでも受け入れます。一方Polarsの`Struct`型は**列と同じく固定スキーマ**を持つ通常のデータ型で、`object_construct`に近い`pl.struct()`は「決まったフィールドの集まり」を1列にまとめるだけです。',
    pitfall:
      '**`str.json_decode()`はPolarsの`Expr`（列に対する遅延式）として使う場合、対象の`dtype`（Structのフィールド定義）を明示的に渡す必要があり、省略するとエラーになります**（実行して確認＝`dtype=None`は「Expr版はスキーマを自動推論できない、必要なら`Series.str.json_decode()`を使え」という趣旨のエラーになります）。Snowflakeの`PARSE_JSON`はスキーマの事前定義が一切不要なので、**行ごとにキーが異なるような真にスキーマレスなJSONは、Polars側では事前にStructのスキーマを揃えるか、行ごとの構造差を許容する別の設計に作り替える必要があります**。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.parse_json',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.str.json_decode.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-30',
    },
  },
  {
    slug: 'sqrt-exp-ln',
    title: 'sqrt / exp / ln',
    category: 'expressions',
    summary: '平方根、指数関数（eのべき乗）、自然対数を求めます。',
    snowparkCode: 'sqrt(col("x"))\nexp(col("x"))\nln(col("x"))',
    polarsCode: 'pl.col("x").sqrt()\npl.col("x").exp()\npl.col("x").log()',
    difference:
      '`sqrt`/`exp`は名前も対応も直接的です。**`ln`（自然対数）だけ名前が違う**＝Polars側は引数無しの`.log()`が自然対数（底e）に対応します。実行して確認したところ`sqrt(4)=2.0`・`sqrt(9)=3.0`、`ln(4)`と`.log()`の結果は両方とも`1.386...`（自然対数の定義どおり）で一致します。',
    pitfall:
      'Polarsの`.log()`は**引数で底を指定できます**（`.log(10)`で常用対数など）。名前だけ見ると「対数全般」を指す関数に見えるため、**引数を省略すると自然対数になる**という既定値を知らないと、常用対数（底10）のつもりで書いたコードが自然対数になってしまいます。Snowpark側は`ln`（自然対数専用）と`log`（底を指定する2引数版）が別関数として分かれているので、Polarsに移植する際は「底を省略したら自然対数」というルールを意識してください。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.ln',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.log.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-30',
    },
  },
  {
    slug: 'left-right',
    title: 'left / right',
    category: 'expressions',
    summary: '文字列の先頭・末尾から指定した文字数を取り出します。',
    snowparkCode: 'left(col("code"), 3)\nright(col("code"), 3)',
    polarsCode: 'pl.col("code").str.slice(0, 3)\npl.col("code").str.slice(-3)',
    difference:
      'Snowparkには`left`/`right`という専用の関数があるが、Polarsには同名の専用メソッドが無く、`substring`のページで扱った**`str.slice`を使い分けます**（開始位置`0`から3文字＝先頭3文字、開始位置`-3`＝末尾から3文字目以降を最後まで）。`"ABCDEF"`を実行して確認したところ、`left(_, 3)`は`"ABC"`、`str.slice(0,3)`も`"ABC"`、`right(_, 3)`は`"DEF"`、`str.slice(-3)`も`"DEF"`で一致します。',
    pitfall:
      '`right`に対応する`str.slice(-3)`は**「末尾から3文字」を負のインデックスの開始位置だけで表現**しており、`substring`のページで説明した1ベース/0ベースの違いに加えて、**負の数を使う書き方に慣れていないと直感的に読みにくいです**。`str.slice(-3)`は「末尾から3文字目の位置から、指定が無ければ最後まで」という意味で、`length`引数を省略できる点も`left`側（`str.slice(0,3)`は`length`必須）との非対称性として押さえておいてください。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.left',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.str.slice.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-30',
    },
  },
  {
    slug: 'reverse',
    title: 'reverse',
    category: 'expressions',
    summary: '文字列の文字の並び順を反転させます。',
    snowparkCode: 'reverse(col("code"))  # "Hello" → "olleH"',
    polarsCode: 'pl.col("code").str.reverse()  # "Hello" → "olleH"',
    difference:
      'Snowflake公式ドキュメントは「文字列内の文字の並び順（またはバイナリ値のバイト順）を反転させる」と明記しています。Polarsの`.str.reverse()`も実行して確認したところ`"Hello"`→`"olleH"`と**文字単位の反転**で完全に一致します。',
    pitfall:
      '**Polarsには`.str.`を付けない`Expr.reverse()`という別のメソッドが存在し、これは全く別の意味＝「列（Series）の行の並び順を反転させる」処理**になります。実行して確認したところ、`["abc","de"]`という2行の列に対して`.reverse()`（`str`無し）を呼ぶと`["de","abc"]`（行の順序が逆転）になり、`.str.reverse()`を呼ぶと`["cba","ed"]`（各文字列の中身が反転）になります。**`.str.`を書き忘れてもエラーにならず、行の順序を入れ替えるという意図と全く違う処理が静かに実行される**ため、このサイトで最も見落としやすい落とし穴の1つです。',
    snowparkDocUrl: 'https://docs.snowflake.com/en/sql-reference/functions/reverse',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.str.reverse.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-30',
    },
  },
  {
    slug: 'charindex',
    title: 'charindex',
    category: 'expressions',
    summary: '文字列の中で、指定した部分文字列が最初に現れる位置を求めます。',
    snowparkCode: 'charindex(lit("world"), col("text"))  # "hello world" → 7',
    polarsCode: 'pl.col("text").str.find("world")  # "hello world" → 6',
    difference:
      'Snowparkの`charindex`はSQLの`CHARINDEX`（`POSITION`の別名）に変換され、公式ドキュメントに「1ベースの位置を返す」と明記されています。Polarsの`str.find`は文字列メソッドの慣習に沿って**0ベース**です。実行して確認したところ、`"hello world"`の中の`"world"`は、Snowpark側の考え方で数えると7文字目（`h`が1文字目）、Polars側は6（`h`が0文字目）と、**`substring`のページと同じ「1ベース vs 0ベース」のずれ**がここにも現れます。',
    pitfall:
      '`charindex`の**引数の順序**にも注意が必要です（`inspect.signature`で確認）＝Snowparkは「探したい文字列」が第1引数、「探される側の文字列」が第2引数という、直感（対象が先）と逆の順序です。`array_contains`のページと同じ「値が先、対象が後」という並びなので、混同しやすい関数どうしとして併せて覚えておくとよいです。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.charindex',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.str.find.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-30',
    },
  },
  {
    slug: 'to-decimal-to-varchar',
    title: 'to_decimal / to_varchar',
    category: 'expressions',
    summary: '文字列を指定した精度の数値に変換します／数値を文字列に変換します（書式指定つき）。',
    snowparkCode: 'to_decimal(col("price_str"), 10, 2)\nto_varchar(col("price"), \'$999,999.00\')',
    polarsCode: 'pl.col("price_str").cast(pl.Decimal(10, 2))\npl.col("price").cast(pl.Utf8)  # 書式指定は無い',
    difference:
      '`to_decimal`と`.cast(pl.Decimal(precision, scale))`は近いです。実行して確認したところ、**精度を超える値を渡すとどちらもエラーになる**点まで一致します（Snowflake公式ドキュメントの「精度を超えるとエラー」と、Polarsの`InvalidOperationError`を個別に確認）。',
    pitfall:
      '**`to_varchar`の書式文字列機能に対応するAPIがPolarsにありません**。Snowflakeの`to_varchar(col, \'$999,999.00\')`はカンマ区切りや通貨記号つきの文字列を1回の呼び出しで生成できるが、Polarsの`.cast(pl.Utf8)`は単純に数値を文字列化するだけで書式の概念がありません。同じ見た目の文字列が必要な場合、Python標準の`f"{x:,.2f}"`のような書式指定を行ごとに適用する（`map_elements`等）処理を別途組む必要があり、Snowpark側の1関数呼び出しでは済みません。',
    snowparkDocUrl:
      'https://docs.snowflake.com/en/developer-guide/snowpark/reference/python/latest/snowpark/api/snowflake.snowpark.functions.to_decimal',
    polarsDocUrl: 'https://docs.pola.rs/api/python/stable/reference/expressions/api/polars.Expr.cast.html',
    verified: {
      polarsExecuted: true,
      snowparkStaticChecked: true,
      polarsVersion: '1.36.1',
      snowparkSdkVersion: '1.51.1',
      date: '2026-08-30',
    },
  },
];
