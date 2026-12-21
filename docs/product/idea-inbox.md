# Idea inbox

Ideas for what these configurations could do, not yet planned.

## Searchable reasons in commit messages

Trailers are `Key: value` lines in the last paragraph of a commit message. `Co-Authored-By` is one. Git can parse them, so reasons recorded as trailers can be listed by kind. For example, this lists every alternative that was rejected, by commit:

```sh
git log --format='%h %(trailers:key=Rejected,valueonly)'
```

The [Lore proposal](https://arxiv.org/html/2603.15566) suggests recording decisions this way, for agents to look up before they change code. Four of its trailers seem useful:

```txt
Constraint: SQS FIFO allows 300 messages a second
Rejected: SQS FIFO, because its limit is below our peak
Not-tested: failover, which needs a second region
Directive: keep the consumer idempotent, because messages can arrive twice
```

- **Gain:** searching by kind. The reasons themselves are already in the commit bodies, as prose.
- **Cost:** more ceremony in each commit. A squash merge can also drop them, if it doesn't keep the commits' messages.
- **What would settle it:** use `Rejected:` and `Not-tested:` in one repository for two weeks. Keep them only if someone, or an agent, actually searches for them.

## Handoff notes for work that spans sessions

An agent could keep its progress, next steps, and open threads in `.agents/handoff.md` on a feature branch, and delete it before merging.

- **Gain:** a new session could pick up unplanned work where the last one stopped.
- **Cost:** it assumes feature branches, and most of these repositories work on `main`. Stories are also meant to be small enough to design and build in one plan mode session.
- **What would settle it:** losing track of unplanned work between sessions three times.
