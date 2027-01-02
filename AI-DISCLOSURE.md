# AI Disclosure

This website is built with an AI assistant, **Claude** (by Anthropic), working from Deovandski's life, words, photos and direction. This page says plainly which parts are human work, which parts the AI wrote, and how the two fit together.

## The short version
- **The life is human-made.** The stories, opinions, travels, recipes, reviews and photos are Deovandski Skibinski Junior's. The #HusbandOutWorld series and its world are too, with artwork by Mitsukiven and Feiourm.
- **The code is AI-written, at his direction:** the pages, the games, the tools and the checks.
- **Some words are AI-written.** Buttons, menus, help and docs, and the Survival guide's summary of the Army manual. "Good Mood Claude" and "Bad Mood Claude", the reviews on a few tabs, are Claude's and are signed that way.
- **Pictures:** Deo and Peeta in pixels, the game art and the food in "Would Deo eat it?" are drawn by code the AI wrote, with no image model. A picture made by an image model says "AI-generated" in its description: that's Lord Peeta of Tuxford, on the Pets tab.
- **The translations are AI-written, and every translated page says so.** Claude translated the English ahead of time (not machine translation on the fly), following Deovandski's rules: names are written by sound, never translated. English is the source; if a translation and the English disagree, the English wins.
- **A human decides.** Deovandski directs the work, sets the rules, and reads and merges every pull request.

## Attribution statement
Modeled on the questions in IBM's [AI Attribution Toolkit](https://www.research.ibm.com/blog/AI-attribution-toolkit) (what AI was used, what it contributed, how much humans shaped it, and who is accountable):

> **AI system:** Claude, a large language model by Anthropic, used as an assistant with access to the repository files (November and December 2026).
> **Human contribution:** the stories, photos, data and ideas; the rules; the review and approval of every change.
> **AI contribution:** designing and coding the website, its games and its tools; translating the website; writing the docs, the interface text and the signed reviews.
> **Human modification:** Deovandski reviews and requests changes.
> **Accountability:** Deovandski Skibinski Junior.

## File by file

| Path | Where it comes from | What the AI did |
|---|---|---|
| [.github/](.github), the docs and this page | Deovandski's direction and the patterns of his other repositories. | Written by the AI. |
| [content/](content) (stories, lists, photos) | Deovandski's own words, photos and lists. | Laid them out for the website, shrank the photos and took their location out. |
| [content/i18n/](content/i18n) | The website's English. | **Translated by the AI**, piece by piece. |
| [content/old-blog/](content/old-blog) | Deovandski's 2016 website. | Made it run again inside an old PC. Its own files are unchanged. |
| [content/survival/](content/survival) | The U.S. Army survival manual FM 3-05.70. | Summarized it into short chapters. |
| `critique.md` and `critique-bad.md` in [content/](content) | Deovandski's request for a good and a bad review. | **Written by the AI**, and signed as Claude's. |
| Data pulls ([DATA-PULLS.md](DATA-PULLS.md)) | Deovandski's own numbers: rides, games, shows, reviews, repositories. | Wrote the scripts that count them and leave the private parts out. |
| [public/time-keeper/](public/time-keeper), and the Vraki typeface in [src/assets/fonts/](src/assets/fonts) | #HusbandOutWorld. | Copied as they are. |
| [src/lib/deoSays.ts](src/lib/deoSays.ts) (what pixel Deo says while he fishes on the home page) | Things Deovandski wrote on this website, and a few lines of his own ("Howdy there partner!", "u stalking me?"). | **Most lines are written by the AI** in his voice, and he approved them. |
| [src/](src), [scripts/](scripts) | Deovandski's ideas, and components shared with his other repositories. | Designed and coded. |

## Contributing
If you used AI for a contribution, say so in the pull request and add a line to the table above.

Every issue, pull request or suggested code from anyone other than Deovandski is flagged (the `needs-deo-interview` label) for him to talk with you first. Nobody, human or agent, runs its code until he has reviewed and approved it.

© Deovandski Skibinski Junior.
