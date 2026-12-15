# Youssef Gamal — portfolio

A single-page portfolio built as a working AI lab. The hero runs a real neural network in the
browser (two layers, backprop, Adam) training on two interleaved spirals, and the "Lab" section
lets a visitor pick a dataset, change the hidden layer width, and drop their own points to watch
the decision boundary move.

No frameworks, no build step, no external requests. Open `index.html` in any browser, or drop the
folder on any static host.

## Files

```
index.html          the page structure
css/style.css       all styling (tokens at the top: colours, fonts, spacing)
js/content.js       <- every word and link lives here. Edit this, not the HTML.
js/model.js         the neural network: datasets, forward pass, backprop, Adam, drawing
js/app.js           renders content.js into the page, nav, scroll reveals, lab controls
shots/              reference screenshots (desktop hero, projects, mobile)
```

## How to edit

Open `js/content.js` in any text editor. It is one object with sections in the order they appear on
the page. Save, reload the browser, done.

Two rules built into the renderer:

- Any string starting with `TODO:` is treated as missing. The element is hidden instead of showing
  the marker, so you can leave a field unwritten without breaking the layout.
- Inside a heading, `*word*` becomes the italic serif accent. For example
  `"Machine learning, *shipped*."`

## Work section, CV, and open items

The Work section shows **Telco Churn AI** as the feature card and **EnterpriseAI** below it. The
Smart University, Push-to-Deploy Pipeline and RAG System cards were removed at his request and are no
longer in `js/content.js`.

**The CV** is `assets/youssef-cv.pdf` (his own file). `contact.resume` points at it, so the Download
CV button is live: over http(s) it downloads the PDF, and when the folder is opened from disk the
button opens the PDF in a new tab. The one-file build embeds the same PDF and hands it to the button
as a blob, so the download works there too.

Open items, all marked in `js/content.js`:

- **Availability wording** (`status` and the "Open to" fact) is my phrasing, not his. Confirm or cut.
- **Telco Churn AI live demo** points at his Hugging Face Space, which answered 503 when checked
  (usually just asleep). Wake it or remove that link.

Everything else comes from his public GitHub profile and README: the Menoufia University degree
dates, the TREND Egypt internship, the NTI training, the churn model's ROC-AUC / recall / F1, the
EnterpriseAI work, Answer Quickly, the FCI StudyHub bot, and his stack list. Nothing was invented.

## Publishing

- **GitHub Pages**: push the folder to a repo, Settings → Pages → deploy from branch, root.
- **Netlify / Vercel**: drag the folder in. No build command, publish directory is the folder root.
- **Your own domain**: any static host works; there are no server-side pieces.

## Notes on the demo

`js/model.js` is the real thing: a 2 → H → 1 network with `tanh` hidden units, sigmoid output,
binary cross-entropy, and Adam. The boundary you see is a marching-squares contour of `p = 0.5`,
stroked as a vector path, so it stays crisp at any size. Training pauses when the canvas scrolls
out of view, and visitors who prefer reduced motion get a pre-trained static model instead of the
animation.
