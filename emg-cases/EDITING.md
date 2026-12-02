# EMG lab: clinical cases — how the files are arranged

The page used to be one 5,500-line `index.html`. It is now split by purpose. The code was moved, not
rewritten. The browser still loads everything as one page: `index.html` lists the scripts in order at the
bottom, and each file can use what the files above it define.

## Where things are

| File | What it holds | Edit it to… |
|---|---|---|
| `cases/arm-cases.js` | Upper limb patients (`ARM_CASES`) | add or change an arm case |
| `cases/leg-cases.js` | Lower limb patients (`LEG_CASES`) | add or change a leg case |
| `cases/body-cases.js` | Full body patients (`BODY_CASES`), including the three ALS patients | add or change a full body case |
| `cases/all-cases.js` | Joins the three lists and fills in defaults | (normally nothing) |
| `js/answer-options.js` | Lesion names, the localisation menu (`LOCS`, `LOCS_LEG`, `DIFFUSE_DX`), follow-up questions, case sets | add a new answer choice |
| `js/anatomy.js` | Extra muscles, leg nerves and roots, length-dependent reach, motor unit sizes | change anatomy (read the handoff first) |
| `js/case-logic.js` | Turns a case's lesions into conduction and needle findings | change how lesions act (clinical logic) |
| `js/model-plexus.js`, `js/model-emg.js`, `js/model-ncs.js` | The simulation models | rarely |
| `js/figures.js` | Coordinates for drawing the arm and leg | rarely |
| `js/ui-helpers.js`, `js/app.js` | Page behaviour: menus, screens, report, answer panel | layout or behaviour changes |
| `style.css` | Colours, fonts, layout | appearance |
| `index.html` | The page layout (HTML), the guide text and the script list | page text, guide |

Each case is now in one place: its referral (`from`, `q`), its recall summary (`pattern`) and its "why not"
answers (`wrong`) sit inside the case object. Before, these were in three separate lists further down the file.

## Adding a case

1. Open the file for the tab (`cases/arm-cases.js`, `leg-cases.js` or `body-cases.js`).
2. Copy a similar case, from its `{` to its `},`, and paste it where it should appear in the menu.
3. Give it a new `id` (short, unique, no spaces). Change the text and lesions.
4. Open the page (see "Testing" below), pick the case, and check the studies and the answer panel.

Watch the punctuation: every case ends `},` except the last in the list, which ends `}`. Text goes in
single quotes; to use an apostrophe inside, write `\'` or wrap that text in double quotes.

## The fields of a case

| Field | Meaning |
|---|---|
| `id` | Unique short name for the case (it also marks the case as answered with a ✓) |
| `limb` | `'leg'` or `'body'`. Leave out for an arm case |
| `set` | `'classic'` (easy), `'variant'` (moderate), `'double'` or `'messy'` (advanced). Leave out for `'classic'` |
| `title`, `who` | Menu title; age and sex |
| `weeks` | Weeks since onset at the time of the study (sets fibrillations, reinnervation, Wallerian degeneration) |
| `ongoing`, `span` | Ongoing axon loss (motor neuron disease, polyneuropathy), spread over `span` weeks (52 if left out) |
| `noFasc` | Ongoing loss without fasciculations (polyneuropathy) |
| `from`, `q` | Referral source and referral question |
| `hx`, `exam` | History and examination. The exam paragraph is split into Inspection / Strength / Reflexes / Sensation / Special tests automatically, sentence by sentence, by keywords (`EXAM_PARTS` in `js/case-logic.js`) |
| `lesions` | Lesions on the right side (see below) |
| `left` | Lesions on the left side |
| `myo`, `myoL` | Myopathy, right and left (see the comment above `inList` in `js/anatomy.js`) |
| `dx` | The diagnosis shown in the answer panel |
| `answer` | `{ loc, path, side }`. `loc` is an id from the localisation menu in `js/answer-options.js`; `path` lists the accepted pathophysiology answers (`'axonal'`, `'demy'`, `'both'`, `'none'`); `side` is `'R'`, `'L'` or `'both'` (right if left out, except a normal study) |
| `answer2`, `miss` | Second lesion in a two-lesion case, and what shows each lesion if the student misses it |
| `start` | The side the study opens on when the answer has no side |
| `teach` | Teaching points, one string each |
| `key` | The studies a good workup includes: `[label, ['ncs:medM', 'emg:APB', 'side:L', …]]`. Any one item in the list satisfies that line |
| `pattern` | One-line recall summary |
| `wrong` | For each tempting wrong localisation id, why this case's findings argue against it |

### Lesions

`{ at: 'R_C7', axon: 0.55 }` means 55% of the axons through the C7 root are lost. Other properties:

- `block`: fraction of surviving axons blocked at that segment (conduction block)
- `dem`, `focal`, `spread`: focal demyelination: mean slowing, over `focal` mm, with `spread` between axons
- `weeks`: this lesion's own age, when it differs from the case's
- `motorOnly`: spares the sensory fibres (multifocal motor neuropathy)

`at` names a segment: roots `R_C5`…`R_T1` and `R_L2`…`R_S2`, trunks `UT`, `MT`, `LT`, cords `LC`, `PC`, `MC`, nerve
segments such as `MEDW` (median at the wrist) or `ULN1` (ulnar at the elbow), and the whole-body lesions `LEN`,
`DIFF`, `DRG`. The full list with plain names is `LESNAME` in `js/answer-options.js`; the generalised-disease
properties are described in the comments in `js/anatomy.js`.

## Testing

Opening `index.html` straight from the folder works. To check it as GitHub Pages serves it, run a local server
from the repository folder and open `http://localhost:8123/emg-cases/`:

```powershell
python -m http.server 8123
```

If the page is blank or a menu is empty after an edit, press F12 and look at the Console tab: a typo in a case
file shows as a red error naming the file and line.
