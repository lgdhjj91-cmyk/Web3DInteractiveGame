# Optional sound assets

The sound manager looks for short, soft MP3 files named `collect`, `questComplete`, `coin`, `modalOpen`, `modalClose`, `enter`, `exit`, `place`, `error`, and `friendship` in this folder.

When a file is absent or cannot play, the game quietly uses a tiny Web Audio tone instead. Replace the fallback by adding optimized local MP3 files with those names; no runtime generation API is used.
