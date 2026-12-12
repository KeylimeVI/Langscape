# Langscape automation language

**Status:** Draft design. This document specifies the intended behavior of the examples, not a complete grammar. Unresolved choices are listed at the end.

The language is a shell for composing Langscape tools. Read an input, pass a value through one or more transformations, and write the result if it needs to be saved. A pipeline can carry a string, a structured Markdown note, or another Langscape value; it does not have to turn everything into text. **Lisc** describes sound changes. The **automation language** decides what to run them on and where the results go.

## Operators

| Form | Meaning |
| --- | --- |
| `input > stage` or `stage < input` | Pass the input into the stage. The arrow points to the stage. |
| `value >> destination` or `destination << value` | Write the value to the destination. The arrow points to the destination. Neither form means append. |
| `left + right` | Build a new Markdown value by merging two Markdown values. Keep what is unique to either side; the right side wins a conflict. Neither operand is modified. |

The direction is a matter of presentation: `word > modern.lisc` and `modern.lisc < word` run the same sound-change program. A `.lisc` file is callable directly in stage position; no separate `lisc` command is needed. Likewise, `result >> Words/love.md` and `Words/love.md << result` write the same value to the same path.

## Property access

Use `object:property` when naming the object explicitly: `word:modern` selects the `modern` property of `word`. Use `:property` when the context supplies the object, as inside a Markdown constructor.

## Markdown constructors

A `{ ... }` block constructs a Markdown value. It optionally takes an existing note as its base. With a base, `:proto` in an input expression reads that note's `proto` property. In destination position, `:modern << expression` writes to the `modern` property of the note being constructed; `expression >> :modern` means the same thing. A property write changes the result in memory, not a file on disk. The constructed note keeps the base's body and any properties the block does not replace. Without a base, the block starts a new note.

### Transform one note

```text
Protowords/love.md > {
    :modern << (:proto > modern.lisc)
    :old << :proto
} >> Words/love.md
```

For the resulting note, `modern` is the sound-changed form of `proto`, and `old` is the original `proto` value. The source note is unchanged. The same workflow can be written with the arrows pointing left:

```text
Words/love.md << ({
    :modern << (modern.lisc < :proto)
    :old << :proto
} < Protowords/love.md)
```

### Construct a note from scratch

```text
{
    :gloss << "love"
    :old << $1
} >> Words/love.md
```

No source note is required. Here `$1` is the first script argument.

### Merge independently produced notes

```text
(Base/love.md + Overrides/love.md) >> Words/love.md
```

If the base supplies `gloss` and `register`, and the override supplies `register` and `example`, the result contains `gloss`, the override's `register`, and `example`. `+` combines two already-available Markdown values. Use `>` instead when the right side is a constructor that needs the left note as input.

## Batching with `*`

`*` is both a **bound variable** and an instruction to **map the enclosing workflow**. The source pattern gives `*` its possible values; each match runs the workflow with one binding. Reusing `*` in a destination substitutes that same binding. It does not search the destination folder or pair two independently listed sets of files.

### Transform a folder into another folder

```text
Protowords/*.md > {
    :modern << (:proto > modern.lisc)
    :old << :proto
} >> Words/*.md
```

For `Protowords/love.md`, `*` is `love`, so the destination is `Words/love.md`. For `Protowords/water.md`, it is `water`, so the destination is `Words/water.md`. No destination files need to match before the script runs.

### Update the source notes

```text
Words/*.md > {
    :modern << (:proto > modern.lisc)
    :old << :proto
} >> Words/*.md
```

Because the destination uses the same folder and the same wildcard binding, each result is written back to its own source path. No `in-place` keyword or second read is needed.

## Dictionary-backed lexer

`lexer(keys, values)` constructs a stage. The caller chooses the dictionary's key and value fields. Each key must stay paired with the value from the **same dictionary entry**. The resulting lexer takes a string, matches occurrences of the keys in it, and substitutes their corresponding values. For example, a dictionary mapping `love` → `ama` and `water` → `akwa` converts `love water` to `ama akwa`.

### Gloss to surface form

```text
let sentence = $1
$sentence > lexer(Protowords:gloss, Protowords:word) > modern.lisc >> Sentences/sentence.md
```

Here `Protowords:gloss` and `Protowords:word` designate two fields of the same lexicon: `gloss` supplies the keys and `word` the values. The constructed lexer replaces the glosses in the argument with proto forms, then `modern.lisc` applies sound changes. The writer saves the result. The notation for projecting lexicon fields and saving text to Markdown is still provisional.

## Open decisions

- **Constructors and merges:** Can a field expression see a property assigned on a previous line, or only the base? What happens when a field is missing? For `+`, do nested properties merge recursively, and how do two nonempty note bodies combine?
- **Wildcard scope:** How do multiple independent wildcards, recursion, and zero matches work? Can a binding be used anywhere an ordinary value can?
- **Writes:** Outside intentional source-to-source updates, what happens when the destination already exists? Should a failed iteration prevent all writes or only its own? How is a string written into a Markdown file?
- **Lexing:** What defines a match: whole tokens, substrings, or multiword keys? How are overlapping keys, duplicate keys, unmatched text, and separators handled?
- **Grammar:** Finalize path quoting, variable references, operator precedence and grouping for mixed-direction expressions, and whether `print` is a terminal command or a pass-through preview.
