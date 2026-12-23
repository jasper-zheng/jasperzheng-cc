# jasperzheng.cc  

Source codes for [jasperzheng.cc](https://jasperzheng.cc)  

To run:
```bash
cd ./src
python manage.py runserver
```

## Doodles on the homepage, Works listing and individual work pages

In Django Admin, open the current **Bio** and edit its **Texts** HTML field.
Wrap a word, phrase or link in a `<span>` with one `data-doodle` value.
Save the bio and reload the homepage to see the result.

```html
<p>I build <span data-doodle="circle">interactive</span> tools for
<span data-doodle="wave" data-note="my favourite part!">making music</span>.</p>
```

### Work titles and summaries

In Django Admin, open **Works**, select a work and edit **Work Title** or
**Summary**. Plain text works as before. Wrap just the phrase in a span.
The page supplies the heading or paragraph.

**Work Title** appears on cards and the individual work page. Its
120-character limit includes the markup.

```html
<span data-doodle="circle">↑↑↑%</span> - aestheticise chaotic dynamics in the physical world
```

**Summary** appears on work cards.

```html
A <span data-doodle="circle">sound installation</span> exploring
<span data-doodle="wave" data-note="listen closely!">sound and light</span>.
```

All 12 types below work in both fields. Only doodle spans and their
`data-doodle`, `data-note` and `data-waveform` attributes are supported.
Other tags display as text. You can nest spans to combine effects.

Save and reload **Works** (`/works/`). Works marked **Display in Home.html?**
also show the same annotations on the homepage. Handwritten notes appear
below the title or summary with arrows pointing to their phrases on all screen sizes.
Each work card starts its own animation sequence.

### Doodle reference

Use the lowercase names below. You can repeat a type on as many spans as you like.

| Type | Appearance | Draw time | HTML example |
| --- | --- | ---: | --- |
| `circle` | Loose oval around the text | 450 ms | `<span data-doodle="circle">interactive</span>` |
| `box` | Rectangle with uneven edges | 550 ms | `<span data-doodle="box">PhD student</span>` |
| `cloud` | Scalloped outline | 650 ms | `<span data-doodle="cloud">ideas</span>` |
| `wave` | Wavy underline | 500 ms | `<span data-doodle="wave">creations and expressions</span>` |
| `double` | Two overlapping underline strokes | 450 ms | `<span data-doodle="double">Creative Computing</span>` |
| `waveform` | Audio waveform beneath the text | Static | `<span data-doodle="waveform">Music</span>` |
| `sparkle` | Two small stars above the last word | 300 ms | `<span data-doodle="sparkle">understandable</span>` |
| `rays` | Three emphasis marks above the last word | 250 ms | `<span data-doodle="rays">new</span>` |
| `arrow` | Curved arrow pointing back at the text | 450 ms | `<span data-doodle="arrow">selected works</span>` |
| `note` | Pair of musical notes | 400 ms | `<span data-doodle="note">Alaska Winter</span>` |
| `network` | Three connected nodes | 550 ms | `<span data-doodle="network">AI systems</span>` |
| `cursor` | Mouse pointer with click marks | 400 ms | `<span data-doodle="cursor">human-AI interaction</span>` |

The older `<span data-doodle="wave" data-waveform>Music</span>` syntax still
draws the static waveform. Unknown types leave the text undecorated.

### Handwritten notes

**`data-doodle="note"` draws musical notes.** The optional **`data-note`**
attribute adds a handwritten comment to any of the 12 doodles. Put both
attributes on the same span. To annotate an existing link, wrap the entire
anchor so its destination and styling stay intact.

```html
<p>He released music under the name
<span data-doodle="note" data-note="listen here!"><a href="https://open.spotify.com/artist/4VHsaIKWFpRd9xcYaD4u1P" target="_blank" class="actived-underline">Alaska Winter</a></span>.</p>
```

- Keep comments short. They render as plain text. Use `&quot;` for double
  quotes inside a double-quoted attribute. Blank comments are ignored.
- A curved arrow connects each bio comment to its phrase. It draws after the
  doodle, then the comment fades in.
- With at least 160 px of space beside the bio, comments sit in the right
  margin. On narrower screens, they appear below their paragraph in reading
  order. Each arrow curves around the nearer edge of the paragraph. Use
  `<p>` elements to group comments with the right text.
- To remove only the comment, delete `data-note`. To remove the entire
  annotation, unwrap the span and keep its contents.

### Wrapping, motion and accessibility

Outlines and underlines follow each line of a wrapped phrase. Small accents
and icons appear only on the last line. Resizing repositions the drawings
without replaying completed animations.

Animated doodles draw once when they enter the viewport. Within each homepage
section, the start delay increases by 150 ms in reading order. With reduced
motion enabled, doodles and comments appear without animation.

Screen readers skip the decorative SVGs and can read the comments. With
JavaScript disabled, the original text and links remain available, but doodles
and comments are absent. Keep essential information in the paragraph itself.

The handwritten font is [Caveat](https://github.com/googlefonts/caveat),
hosted locally under the [SIL Open Font License](src/works/static/fonts/Caveat-OFL.txt).
