# Changelog

## 0.2.7

- Runs on DeepSeek Harness 0.3 as well as 0.2: the supported range now ends below 0.4.0 instead of 0.3.0. Nothing else changed.

## 0.2.6

- The sidebar entry keeps its label ("Practice") when the plugin serves nothing else: the page's words are now served even with no `root` set, where before the entry showed the bare key `panel`.
- When the page can't load (no `root`, so none of its files are served), it says so and points at the README instead of a bare "Something went wrong".

## 0.2.5

- The page pieces and shared helpers now come from `@soffits/dsh-plugin-sdk`, which replaced `@soffits/dsh-ui-kit`, `@soffits/dsh-ui-actions` and `@soffits/dsh-host-kit`; the page asks the profile for that package first. Install `@soffits/dsh-plugin-sdk` in the profile alongside this plugin.

## 0.2.4

The folder watchers close when the plugin is unloaded or reloaded; before, each reload left them running.

## 0.2.3

The page opens faster. Its state is one `practice overview` call and the progress view one `progress --recent` call, instead of several calls in a row, and the page shows the first state it reads instead of waiting for the refresh the event stream asks for when it connects. Needs a `practice` with `overview` and `progress --recent`.

## 0.2.2

The page's words are read from the locale files on each request and not kept by the browser, so a page updated in place gets its new words right away instead of showing raw keys.

## 0.2.1

- The open lesson sits above the list of lessons, the lesson's task shows "Lesson" instead of a missing word, a lone clip is labelled "Play", and the four tabs fit a phone width.

## 0.2.0

- Lessons for beginners: a Lessons view (when the language has foundations lessons in the practice tool) and the next lesson as a task of today's session. Each lesson has its explanation, every item with normal and slow example audio, the whole lesson as one listen-and-repeat file, recording of a repeat per item or for all items with read-aloud feedback marked as a low-reliability hint, and a button to mark it done.
- Review cards with audio: hear, say aloud, number dictation, which-of-two for minimal pairs, and words with an example sentence, with play buttons; new words are marked.
- Example audio is served from the learner's own audio folder with byte ranges and long caching.

## 0.1.3

- `@deepseek-ai/schemastery` is a peer dependency (DSH provides it) instead of a pinned dependency, so a package manager no longer moves a private copy of it when versions change under a running DSH, which stopped the plugin from loading after an in-place update.

## 0.1.2

- A practice or jobs folder deleted while DSH runs is created again and watched again, so open pages keep updating and uploads keep working without a restart.
- Counts use each language's plural forms ("1 card due", "2 cards due"; French and Chinese too).
- A browser's WebM recording gets its duration (copied with ffmpeg when it is available), so the player no longer shows 0:00 / 0:00.
- The release goes out through a tag workflow with npm trusted publishing.

## 0.1.1

- The empty state's button no longer sits against the text above it.

## 0.1.0

First release: the Today, Review and Progress views, the speaking recorder with prep and response timers and a speech-analysis summary, writing and result entry, finishing a session, "Ask" buttons that open a conversation about an item, live updates from the practice folder, and English, French and Chinese words.
