# Rating and reporting

## Rating

Only the lead agent rates. Rate each recommendation, and use "None" for value where it applies.

| Rating | Immediate value | Long-term value |
| --- | --- | --- |
| High | Removes friction that someone meets weekly, unblocks other work, or removes a rare risk with severe consequences, such as losing data or being unable to recover from an outage | Makes most changes in an active area cheaper or safer, prevents a class of problems, or stops a cost that grows with time |
| Medium | Removes friction or risk met monthly, or by some contributors | Improves one area that will keep changing |
| Low | Rarely met, with minor consequences | Contained, and doesn't compound |

**Effort** includes tests, migration, documentation, review, and the care that risky changes need:

- **S:** one sitting, easy to review
- **M:** one pull request that needs some care
- **L:** several pull requests
- **XL:** needs its own design and a phased rollout

If an L or XL recommendation has a first slice worth shipping on its own, make the slice a separate recommendation and make the rest depend on it.

**Leverage** is value for the effort, and it helps you order the recommendations. Look it up once for immediate value and once for long-term value. No value means no leverage.

| Value  | S    | M      | L    | XL     |
| ------ | ---- | ------ | ---- | ------ |
| High   | High | High   | High | Medium |
| Medium | High | Medium | Low  | Low    |
| Low    | Low  | Low    | Low  | Low    |

**Confidence** is High when you confirmed the finding in code or by running something, Medium when the evidence is strong but indirect, and Low when it depends on something the repository can't show.

Order recommendations as you'd do them:

1. Put prerequisites first, such as tests around code before its refactor.
2. Then whatever gets more expensive with delay.
3. Then by leverage. In close calls, favor what serves the reason for this review, if one is given, then long-term leverage.

When your judgment departs from this order, follow your judgment and say why in that recommendation's **Rating** line.

## Codenames

Start every recommendation, considered item, and group of nits with a codename that begins with `R-`, and every issue with one that begins with `I-`. A codename is a few lowercase words that say what to do or what's wrong, such as `R-refactor-tests` or `I-false-refund-email`. People will use it in conversations, branches, and commit messages, so make it short and expressive.

- **Unique:** no two items share one, in any of the review's files.
- **The only way to refer to an item:** elsewhere, use its codename, linked to its heading if it has one, instead of restating it.
- **Permanent:** in later reviews, an item keeps its codename even if its title or place changes, or it's declined. Don't reuse a codename for something else.

## Order

An item's position is its priority. In every file and section, put what matters most first. Don't number items, and don't add a table or list that repeats the order, because the two would drift apart.

## Report

Write for a busy maintainer who knows the code. Use plain language and GitHub Flavored Markdown. Follow the `bryan:markdown` skill if it's available. State each thing once.

Be comprehensive. The report has no maximum length or number of entries, so never leave something out, or cut its evidence, to make the report shorter. To keep a long report easy to use, write concisely.

Write these files in the report folder, and create it if it doesn't exist. The numbered ones are read in sequence, and a reader can stop after any of them.

- `1-overview.md`, for deciding what to do
- `2-recommendations.md`, for doing it
- `3-observations.md`, for what else you noticed
- `4-evidence.md`, for how you reached your conclusions
- `nits.md` and the files in `issues/`, for looking things up

If the folder already holds a review, read all of it before you replace the numbered files and `nits.md`. Move everything that maintainers have declined, now or in earlier runs, to "Considered but not recommended" with their reason. Carry an open item forward only if you confirm that it still holds. If any of those files has uncommitted changes, leave the folder alone and write to a new one beside it.

### `1-overview.md`

- **Summary:** a short overview that stands on its own. Give the overall verdict and the main themes behind the findings. Say what "good enough" means for this repository at its current stage, and which recommendations get it there. End with the single best first step.
- **Strengths to preserve:** practices worth keeping or spreading, with locations.
- **Where to read more:** a link to each of the other files you wrote, with what it holds.

### `2-recommendations.md`

- **Recommendations:** a full entry for each, in the format below.
- **Smaller recommendations:** those that one line explains completely, with locations. They need no rating.
- **Considered but not recommended:** what was tempting, why it isn't worth doing here for now, and what would change the answer. Include conventional advice that doesn't fit, and oddities that turned out to be justified.

Format for a full entry:

```md
### R-<codename>: <Title as an action>

- **Kind:** refactor, removal, consistency, developer experience, tests, documentation, tooling, missing capability, or one-way door
- **Status:** open (a maintainer can change this to "declined: <reason>")
- **Rating:** immediate value, long-term value, effort, and confidence
- **Where:** `path:line`, and how widespread it is
- **Now:** what the code does today
- **Cost:** who pays, when, and how often
- **Change:** the smallest change that gets most of the value, then the fuller version if it's worth knowing. Include a short code sketch if it's clearer than prose.
- **Depends on:** the codenames of other recommendations, or "nothing"
- **Done when:** an observable check
```

### `3-observations.md`

- **Observations:** what you noticed but couldn't tie to a cost, such as an oddity, an unusual choice, or a departure from a common principle. For each, give its location, what you saw, and what would make it matter. They aren't recommendations, so don't rate them or give them codenames.
- **Known debt:** each record or group of similar records, where it's recorded, and its verdict. Point to the matching recommendation or issue if it's still debt, or give the reason if it's not worth fixing. Recommend clearing out resolved records as one item. Include the suspicions you looked into, with what you found. Omit the section if nothing is recorded.

### `4-evidence.md`

- **Change traces:** for each change you traced, the files touched, what was hard, and the recommendations it supports.
- **Coverage and assumptions:** the commit you reviewed, and any uncommitted changes in the working tree; what you read closely, sampled, and skipped; commands that failed or weren't safe to run; assumptions; unverified claims.

### `nits.md`

Line-level problems: individual names, literals, formatting, comments, and typos.

Group them by kind, so that a maintainer can fix or dismiss a whole group at once. Each group is a heading that starts with its codename, such as `## R-fix-typos: Fix the typos`. Give each nit its location as `path:line` and the fix, in one line. Under a group that a formatter or linter rule could fix or prevent, name the rule. If a nit occurs in too many places to be useful as a list, give the count and a command that finds them all.

### `issues/`

Write one file per category, and only for categories where you came across something: `bugs.md`, `performance.md`, and `accessibility.md`. If a file already exists, add to it without repeating or rewriting what's there. Order issues by severity, and place new ones among the old ones accordingly.

Start each issue with a heading, `## I-<codename>: <Title as what goes wrong>`. Give its location as `path:line`, what goes wrong and when, who it affects and how badly, your confidence, and a suggested fix if you have one.

Issues are specific defects. If several share a structural cause, that cause is a recommendation that links to them.

**Security problems are different, because a committed file could disclose them before they're fixed.** Use the same format, but put them only where the **Security notes** setting says. If it names a file, run `git check-ignore` on the path first, and if the file isn't ignored, use your final reply instead. Keep vulnerable locations, how to exploit them, and their codenames out of every other file. If you recommend a structural security improvement, describe the improvement, not the hole. For an exposed secret, give its location, never its value, and recommend rotating it.
