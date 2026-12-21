# Lash: the Langscape automation language

**Lash** (Langscape + Bash) is a shell for composing Langscape tools. A pipeline carries text or a Markdown note. Lash controls which values to transform and where to write them. **Lexurgy** runs sound changes from `.lsc` files. Lisc is a separate, future tool; `.lisc` files are not supported.

## Run a script

1. On desktop, use **Langscape: Create Lash script** or right-click a folder and choose **Langscape → New Lash script**. Opening a `.lash` file never runs it. You can also click the inline **Run** (play) button next to any `.lash` file in Obsidian's file explorer to execute it directly (the first time a script would overwrite existing notes, Langscape asks for confirmation with an optional **Don't remind me again** checkbox).
2. Use the **Visual | Code** switcher at the top of the editor to build automations either visually or directly in code — both edit the same `.lash` file and run on the same Lash engine:
   - **Visual builder**: A recursive, top-to-bottom vertical flow builder (`Input ↓ Action… ↓ Destination`). Blocks display cleanly without editing clutter until you click a block to edit it. Each block supports multiple load inputs (`Folder`, `Note`, `Property`, `Argument` via `+`), multiple actions/functions (including standalone zero-input `.lash` script blocks, recursive **Edit each note** C-blocks, `.lsc`, dictionary lexers with separate input/output folders, and `.lash` stages via `+`), and multiple save options including **Print**, **Save in place**, **Save to folder**, **Save to file**, and **Save to property**. Each `.lsc` stage has an **Ignore rules** control that lists the file's named rules so you can uncheck the ones to skip for that stage. You can drag and drop elements directly into any legal spot in the pipeline, grab any section's top header bar to reorder sections, or select pipeline elements by right-clicking or dragging a cursor selection box across empty space—showing floating circular **Copy** and **Delete** buttons beside the cursor (`Ctrl/Cmd+C` copies with a click-to-drop ghost, `Shift+click` stamps multiple copies, `Delete`/`Backspace` removes selected elements, and `Esc` or right-click cancels an active ghost). Clicking a block's header **Copy** button copies the entire pipeline so pasting (`Ctrl/Cmd+V` or **Paste step**) drops it into the current file as its own section. Visual edits support `Ctrl/Cmd+Z` undo and `Ctrl+Y` / `Cmd+Shift+Z` redo, and each block has its own collapsible **Show code** dropdown.
   - **Code editor**: Write Lash directly with syntax highlighting, live syntax diagnostics, and IDE autocomplete for vault paths, `.lsc` and `.lash` scripts, variables, and note properties — accept suggestions with `Enter` or `Tab`. Arguments are entered in the workbench panel, one per line starting at `$1`. Paths are relative to the vault root, even when the script is in a subfolder. Only `.lsc` stages require a working [Lexurgy installation](../README.md#get-started).
3. Click **Preview** (or press `Ctrl/Cmd+Enter`) to see selectable printed results (with line numbers, hover per-line copy buttons, and a **Copy all** button) and inspect proposed creates and overwrites (the first pending change opens automatically). For a first batch without Lexurgy, try `Protowords/*.md + { *:old << *:proto } >> Words/*.md` with notes containing a text `proto` property.
4. Review the full contents before choosing **Apply changes**. An existing destination is **replaced**, not patched or appended to. After applying, click **Undo** in the workbench to revert the last applied batch (as long as the written files haven't been modified since). Edit the script or arguments and preview again to revise the plan.

## Operators

| Form | Meaning |
| --- | --- |
| `input > stage` or `stage < input` | Pass the input into the stage. The arrow points to the stage. |
| `value >> destination` or `destination << value` | Write the value to one or more comma-separated destination files or properties (`>> Words/*.md, Backup/*.md`). The arrow points to the destination. Neither form means append. |
| `target ><< actions` | Transform one or more comma-separated files or properties in place (optionally followed by `>> extra`). Equivalent to `target > actions >> target`. |
| `input1, input2 > actions` | Run the same actions and destinations over multiple comma-separated inputs in sequence. |
| `left + right` | Build a new Markdown value by merging two Markdown values. Keep what is unique to either side; the right side wins a conflict. Neither operand is modified. |

The direction is a matter of presentation: `word > modern.lsc` and `modern.lsc < word` run the same sound-change program. A `.lsc` file is callable directly in stage position. Lash batches text inputs for a stage and keeps the results paired with their source notes. Likewise, `result >> Words/love.md` and `Words/love.md << result` write the same value to the same path.

`target ><< actions` feeds a file or property through one or more stages and writes the result back to `target`:

```text
Words/*.md:proto ><< early.lsc > late.lsc
```

It works on whole notes, on individual properties at top level, and inside Markdown constructors (`:modern ><< modern.lsc`).

### Skip named rules in a `.lsc` stage

Add rule names after a `.lsc` file to ignore those rules for that stage only:

```text
Words/*.md:proto > modern.lsc("Syncope", "Lenition") > print
```

This is the same call syntax used for `.lash` arguments. In the Visual builder, select the pipeline and open the **Ignore rules** control beside the `.lsc` file to tick or untick rules; the chosen names are saved in the `.lash` script as those call arguments. Code mode can use the same syntax directly, and both forms run the same engine.

Rules are skipped in memory before Lexurgy runs: the `.lsc` file is never edited, and skipped rules keep their line numbers and comments. An unknown rule name stops the preview with an error naming the file; if every rule is skipped, the stage passes its text through unchanged. If the rule list changes later, the saved names stay in the script and the control points out any that are no longer present so you can clear them.

### Apply a custom font

Add **Apply font** after a text input or action, then enter a Langscape font nickname or name. In Code mode, use `font("name")` as a stage:

```text
"elen síla" > font("tengwar") > print >> Greeting.md
```

The action adds standard Langscape font markup (`{tengwar: elen síla}`). Preview shows the custom font if it is available in the vault, and copying or saving the result keeps the markup. Apply the font after any sound changes or dictionary lookups so they work on the original text.

## Property access

Use `object:property` when naming the object explicitly: `word:modern` selects the `modern` property of `word`. Use `:property` when the context supplies the object, as inside a Markdown constructor.

## Markdown constructors

A `{ ... }` block constructs a Markdown value. It optionally takes an existing note as its base. With a base, `:proto` in an input expression reads that note's `proto` property. In destination position, `:modern << expression` writes to the `modern` property of the note being constructed; `expression >> :modern` means the same thing. A property write changes the result in memory, not a file on disk. The constructed note keeps the base's body and any properties the block does not replace. Without a base, the block starts a new note.

### Transform one note

```text
Protowords/love.md > {
    :modern << (:proto > modern.lsc)
    :old << :proto
} >> Words/love.md
```

For the resulting note, `modern` is the sound-changed form of `proto`, and `old` is the original `proto` value. The source note is unchanged. The same workflow can be written with the arrows pointing left:

```text
Words/love.md << ({
    :modern << (modern.lsc < :proto)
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

In an input pattern such as `Protowords/$file.md`, `$file` declares a named binding. The pattern determines all possible values; the workflow repeats its remaining actions once per match. In each iteration, later uses of `$file` refer to the same match, including in later pipelines. They do not start a new search. Each new name introduces another loop. For example, `Proto/$word.md + Registers/$style.md >> Results/$style/$word.md` makes one note for each combination. Reusing a name in another path substitutes its capture instead. Matches are confined to one path component: `Proto/*.md` excludes subfolders. Declare at most one new binding per input path. An unmatched pattern is an error, as is a batch exceeding 50,000 combinations.

### Transform a folder using `$file`

```text
Protowords/$file.md + {
    $file:modern << ($file:proto > modern.lsc)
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
    *:modern << (*:proto > modern.lsc)
    *:old << *:proto
} >> Words/*.md
```

### Update the source notes

```text
Words/*.md ><< {
    :modern << (:proto > modern.lsc)
    :old << :proto
}
```

Or transform a single property across a folder in place:

```text
Words/*.md:modern ><< modern.lsc
```

Writing the same pattern on both sides (`Words/*.md + { ... } >> Words/*.md`) also updates notes in place. No `in-place` keyword or second read is needed.

## Dictionary-backed lexer

`lexer(keys, values)` constructs a stage. The caller chooses the dictionary's key and value fields. Each key must stay paired with the value from the **same dictionary entry**. The resulting lexer takes a string, matches occurrences of the keys in it, and substitutes their corresponding values. For example, a dictionary mapping `love` → `ama` and `water` → `akwa` converts `love water` to `ama akwa`.

### Gloss to surface form

```text
$1 > lexer(Protowords:gloss, Protowords:word) > modern.lsc >> Sentences/sentence.md
```

Here `Protowords:gloss` and `Protowords:word` designate the input (key) and output (value) folder and property pairs: `gloss` supplies the keys and `word` the values. The two fields can name the same folder or two different folders (e.g. `lexer(Protowords:gloss, Words:modern)`), in which case Lash pairs direct Markdown children by matching filename. Lash rejects missing fields and empty or duplicate keys. Matching is case-sensitive and prefers the longest literal key, including multiword keys. Letters, combining marks, numbers and underscores form words, so `love` does not match inside `lover`. Unmatched text is preserved, and replacements aren't matched again.

## Sequential pipelines and calling `.lash` scripts

A Lash script can contain any number of pipelines, separated by newlines or `;`. They execute one after another against an in-memory view of the vault: each pipeline sees files created or updated by earlier pipelines (nothing touches disk until you click **Apply changes**).

```text
Protowords/*.md + {
    *:modern << (*:proto > early.lsc)
} >> Words/*.md

Words/*.md:modern ><< late.lsc
```

Only interfering writes are rejected: multiple rows within the same pipeline writing to the same destination, or conflicting paths that collide by case/Unicode normalization or as both a file and a folder.

Other `.lash` scripts can be called as functions — either in stage position or with function-call syntax:

- **Piped stage**: `input > helper.lash`, `helper.lash < input`, or `target ><< helper.lash` passes the piped value (text or a Markdown note) as `$1` into `helper.lash`.
- **Piped with extra arguments**: `input > helper.lash(arg2, arg3)` passes the piped value as `$1` and the explicit arguments as `$2`, `$3`, …
- **Direct call**: `helper.lash(arg1, arg2)` or `helper.lash()` passes the given arguments as `$1`, `$2`, …
- **Standalone script call**: `Scripts/build-words.lash` or `Scripts/build-words.lash("Protowords", "Words")` runs the script's pipelines sequentially against the same virtual vault state.

When called for a value, the final pipeline of the called `.lash` script supplies the return value — or, if the script also writes files, its last `print` stage supplies the return value (acting like stdout while still applying the script's vault changes). Each call must produce one return value per call. Arguments can be text or Markdown notes (`$1:proto` and `$1 > { ... }` work when a note is passed as `$1`), and text arguments can be interpolated into paths such as `$1/*.md` or `Words/$1.md`. Pure helper scripts (with no file writes) batch `.lsc` stages across all rows automatically. Circular calls between `.lash` scripts are rejected.

## Evaluation and safeguards

- Use double-quoted strings with JSON escapes. Enclose paths and property names containing spaces or punctuation in backticks. `#` starts a comment outside quotes. Separate statements with newlines or `;`. A newline immediately after an operator continues the expression.
- `+` binds more tightly than piping, which binds more tightly than writing. Parenthesize mixed pipe directions. `print` displays its input and passes it on. A pipeline without a writer also shows its final result.
- `$1`, `$2`, … are script arguments (text from the workbench, or text/notes when passed to a called `.lash` script). Named bindings start with `$` followed by an ASCII letter or underscore, then letters, digits or underscores. A bare bound file such as `$file` denotes its matched note; `word:modern` selects the property from `word.md`. Pipelines only iterate over previously bound named variables that they actually reference.
- Constructors read the original base, not the results of earlier assignments. Property expressions require text; missing and non-text fields are errors. `+` replaces a conflicting field as a whole, including lists and nested maps. A nonempty right-hand body replaces the left body. Editing can reformat YAML; aliases are rejected when editing to avoid changing unrelated fields.
- Pipelines run sequentially against a virtual overlay of the vault snapshot; nothing is written to disk until Apply. Only vault-relative `.md` destinations are supported. Writing text sets the entire file contents. New folders are created on Apply. Duplicate destinations within a pipeline, as well as case-only, Unicode normalization, or file-vs-folder collisions, fail the preview. Unchanged files are skipped.
- A failed preview never writes. Apply rechecks the inputs (including called `.lsc` and `.lash` files) and destinations first. A failure during the actual writes can leave earlier writes in place; Lash reports how many succeeded. After applying (or after a partial write), the workbench's **Undo** button reverts the written files as long as none of them were modified afterward.
