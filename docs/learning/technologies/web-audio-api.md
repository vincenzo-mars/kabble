---
tags: [technology, browser, audio]
---

# Web Audio API

Browser API for playing and shaping sound with low latency: files are decoded once into memory buffers (`AudioBuffer`), then each play is a cheap one-shot source started at an exact time. Better than `<audio>` elements for game effects, which can overlap, need to start right on a tap and repeat often.

In the project: `src/lib/ui/audio.ts` loads the MP3s in `src/lib/assets/audio/`, skips each file's leading silence (`onset.ts`) and plays a random take; `sound.svelte.ts` holds the on/off switch saved in localStorage. On iPhone the audio session is set to `ambient`: sounds follow the silent switch and do not stop the player's music.

The menu music is one looping source (`loop`, `loopStart`, `loopEnd`) under a gain node that fades it in and out, starting past the MP3's [encoder delay](../glossary/encoder-delay.md); the whole context is suspended while the page is hidden.

Sources:

- [MDN, Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [W3C, Audio Session API](https://w3c.github.io/audio-session/)

## Related

- [Autoplay policy](../glossary/autoplay-policy.md)
- [Encoder delay](../glossary/encoder-delay.md)
- [localStorage](../glossary/local-storage.md)
