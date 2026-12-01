# token-meter

A Claude Code mod that adds a usage band above the prompt, updated automatically after every reply:

```
การใช้งาน  ↑1.24M ↓38.1k · ~$0.84
Context     ██████░░░░░░░░░░░░░░  23%  45.2k / 200k
5 ชั่วโมง    ██████████░░░░░░░░░░  51%  รีเซ็ต 16:50
รายสัปดาห์   ██░░░░░░░░░░░░░░░░░░   9%  รีเซ็ต เสาร์ 10:00
```

- **Context**: tokens in the current context window against the model's window size.
- **5 ชั่วโมง / รายสัปดาห์**: your plan's 5-hour and weekly usage limits, with the local time each one resets (shown only on accounts that have these limits, such as Pro and Max).
- **Session totals**: input (↑) and output (↓) tokens this session, plus the estimated cost. The cost is a client-side estimate, not your bill.

Bars turn yellow at 80% and red at 95%. The desktop app, VS Code and mobile draw them as crisp pixel blocks; the terminal draws them with `█░`.

## Install

At the prompt of a terminal session:

```
/plugin install token-meter --marketplace Srirawat/token-meter
```

Answer `y` to add the marketplace, then pick the user scope so the band shows in every session.

From a shell:

```
claude plugin install token-meter --marketplace Srirawat/token-meter
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `Srirawat/token-meter`, then Add plugin.

## Uninstall

```
claude plugin uninstall token-meter
```
