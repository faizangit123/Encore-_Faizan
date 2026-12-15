# Encore

**An interactive theater by [Md Faizan](https://github.com/faizangit123)**

**[Open Encore live ↗](https://encorefaizan.vercel.app/)** · [Developer profile](https://github.com/faizangit123)

[![Encore’s opening scene with a gold title woven into red stage curtains](encore/proof/desktop0.jpg)](https://encorefaizan.vercel.app/)

Scroll down the aisle, part the curtains and follow the folding street into an organ chamber. When the camera turns back, you can see the auditorium from the stage.

- Hold the curtain or the clock to change the scene. Turn on **Sound** and move across the keys to play notes.
- Use ← and → to travel between stops. **Program** includes every project and the reduced-motion option.
- The stage uses React, Three.js and custom WebGL2 shaders. When WebGL is unavailable the program remains readable.

## Run locally

With Node.js 24 and npm, run these commands from the repository root.

```sh
cd encore
npm ci
npm run dev
```

Open [localhost on port 5201](http://127.0.0.1:5201). Use `npm run build` to generate `encore/dist`. See the [production notes](encore/README.md) for preview and test commands.

## Music and ownership

“The House Breathes” is sequenced live in Web Audio. It uses eight [Salamander Grand Piano samples by Alexander Holm](https://github.com/Tonejs/audio/blob/master/salamander/README) under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The included MP3 files are unchanged. Playback adjusts pitch, gain, positioning and reverb.

© 2026 Md Faizan. All rights reserved for the original work. Please do not republish this portfolio or claim it as your own. [Usage terms](LICENSE) · [Third-party credits](encore/public/NOTICES.txt)
