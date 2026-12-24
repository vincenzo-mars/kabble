---
tags: [glossary, audio]
---

# Encoder delay

MP3 (and other MDCT codecs) add a few milliseconds of silence at the start of a file and padding at the end, so a decoded MP3 is longer than its WAV and shifted. Harmless for one-shot sounds, it breaks a seamless loop: the wrap point falls in the wrong place.

In the project: the menu music decodes with 46 ms of silence in front; the loop starts on the first sound instead (`onset.ts`, `audio.ts`).

Sources:

- [LAME Technical FAQ, "Why is a decoded MP3 longer than the original .wav file?"](https://lame.sourceforge.io/tech-FAQ.txt)

## Related

- [Web Audio API](../technologies/web-audio-api.md)
