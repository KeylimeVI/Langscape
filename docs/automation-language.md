# Lash: the Langscape automation language

**Status:** Draft design. This document specifies the intended behavior of the examples, not a complete grammar. Unresolved choices are listed at the end.

**Lash** (Langscape + Bash) is a shell for composing Langscape tools. Read an input, pass a value through one or more transformations, and write the result if it needs to be saved. A pipeline can carry a string, a structured Markdown note, or another Langscape value; it does not have to turn everything into text. **Lisc** describes sound changes. **Lash** decides what to run them on and where the results go.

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

If the base supplies `gloss` and `register`, and the override supplies `register` and `example`, the result contains `gloss`, the override's `register`, and `example`. The right-hand value can also be built by a constructor that reads from an explicit binding, as in the batch examples below. Use `>` when the constructor should instead take the left note as its implicit base.

## Named bindings and batching

In an input pattern such as `Protowords/$file.md`, `$file` declares a named binding. The pattern determines all possible values; the workflow repeats its remaining actions once per match. In each iteration, later uses of `$file` refer to the same match, including in later pipelines. They do not start a new search. Multiple names let a script refer to distinct matches; the rules for combining those bindings are still open.

### Transform a folder using `$file`

```text
Protowords/$file.md + {
    $file:modern << ($file:proto > modern.lisc)
    $file:old << $file:proto
} >> Words/$file.md
```

The binding has a different view depending on how it is used. For the match `Protowords/love.md`:

| Use | What `$file` provides |
| --- | --- |
| `Protowords/$file.md` as input | The match's full source path, `Protowords/love.md`, identifies the source note. The capture itself is `love`. |
| `$file:proto` in an expression | Read `proto` from the note at `Protowords/love.md`. |
| `$file:modern` as a destination inside `{ ... }` | Write `modern` to the Markdown value constructed for this match, not to the source note on disk. |
| `Words/$file.md` as a destination path | Substitute the captured filename part, `love`, to produce `Words/love.md`, not `Words/Protowords/love.md`. |

The constructor produces the replacement fields, and `+` merges them into a copy of the source note. The constructor's fields take precedence. Only the final `>>` writes a file, and it uses the binding rather than searching for an existing destination.

### Use `*` for a pipeline-local binding

`*` is the anonymous shorthand for the same kind of binding and iteration. It takes each possible value from its declaring input pattern, and later uses of `*` in that pipeline refer to the current match. Unlike `$file`, it stops being available at the end of the pipeline where it was declared.

```text
Protowords/*.md + {
    *:modern << (*:proto > modern.lisc)
    *:old << *:proto
} >> Words/*.md
```

### Update the source notes

```text
Words/*.md + {
    *:modern << (*:proto > modern.lisc)
    *:old << *:proto
} >> Words/*.md
```

The same pattern on both sides means each result goes back to its own source path. No `in-place` keyword or second read is needed.

## Dictionary-backed lexer

`lexer(keys, values)` constructs a stage. The caller chooses the dictionary's key and value fields. Each key must stay paired with the value from the **same dictionary entry**. The resulting lexer takes a string, matches occurrences of the keys in it, and substitutes their corresponding values. For example, a dictionary mapping `love` → `ama` and `water` → `akwa` converts `love water` to `ama akwa`.

### Gloss to surface form

```text
$1 > lexer(Protowords:gloss, Protowords:word) > modern.lisc >> Sentences/sentence.md
```

Here `Protowords:gloss` and `Protowords:word` designate two fields of the same lexicon: `gloss` supplies the keys and `word` the values. The constructed lexer replaces the glosses in the argument with proto forms, then `modern.lisc` applies sound changes. The writer saves the result. The notation for projecting lexicon fields and saving text to Markdown is still provisional.

## Open decisions

- **Constructors and merges:** Can a field expression see a property assigned on a previous line, or only the base? What happens when a field is missing? For `+`, do nested properties merge recursively, and how do two nonempty note bodies combine?
- **Binding scope and matching:** How do multiple names combine (nested iteration, matching by key, or another rule)? How do recursion, zero matches, and redeclaration work? What do `$name` and `*` provide in contexts other than note access and path interpolation?
- **Writes:** Outside intentional source-to-source updates, what happens when the destination already exists? Should a failed iteration prevent all writes or only its own? How is a string written into a Markdown file?
- **Lexing:** What defines a match: whole tokens, substrings, or multiword keys? How are overlapping keys, duplicate keys, unmatched text, and separators handled?
- **Grammar:** Finalize path quoting, variable references, operator precedence and grouping for mixed-direction expressions, and whether `print` is a terminal command or a pass-through preview.
