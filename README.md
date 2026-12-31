# UK Universities’ CBC Joint Hackathon website

A plain HTML site with no build step. Open `index.html` in a browser to preview it.

## Put it online

1. Create a repository on GitHub and upload everything in this folder, including the hidden `.nojekyll` file (on a Mac, press Cmd+Shift+. to see it).
2. Go to **Settings**, then **Pages**. Under **Branch**, choose `main` and `/ (root)`, then save.
3. Within about 10 minutes the site appears at `https://YOUR-NAME.github.io/REPOSITORY-NAME/`.

On a free GitHub account the repository has to be public. The site itself is always public.

## Confirm a detail

Anything not confirmed is shown in [brackets]. There are two kinds.

**In `assets/js/config.js`:** contact email, accessibility email, social links, privacy notice, code of conduct, the register-interest link, and whether applications are open. Fill in the value once and it updates everywhere.

**In `index.html` and `apply.html`:** everything else. Search for `tbc`, change the words, and delete `class="tbc"`. The brackets disappear with it. For example:

```html
<span class="tbc">300–500</span>  becomes  400
```

The event name appears several times. Find and replace `UK Universities’ CBC Joint Hackathon` in both files.

## Add a sponsor

Only add logos once a sponsor has signed. Put the logo in `assets/img/sponsors/` and replace one of the empty arches in `index.html`:

```html
<li class="bay is-lit"><a href="https://sponsor.example"><img src="assets/img/sponsors/name.svg" alt="Sponsor name"></a></li>
```

`is-lit` switches the light on behind the logo. Add or remove arches freely. The building fills any space left in a row with dark, empty arches.

## Add a judge

Put a portrait photo (4:5) in `assets/img/judges/` and replace one of the empty places in `index.html`:

```html
<li><img class="judge__photo" src="assets/img/judges/name.jpg" alt=""><p class="judge__name">Name</p><p>Role, organisation</p></li>
```

## Add a track or prize

In `index.html`, find the box in the "Tracks and prizes" section, change the words, and delete `slot` from its class. Copy a box to add another.

## Add a line to the schedule

In `index.html`, copy a line in the "Schedule" section and change the words, the time and `--at`, which is the hour as a number (10:15 is `10.25`). The line moves to its place by itself:

```html
<li style="--at:13"><time datetime="2027-03-20T13:00">13:00</time> Lunch</li>
```

Once both lunch times are in, delete the note about lunch below the schedule.

## Open applications

In `assets/js/config.js`, set `applications` to `"open"`. The buttons change from "Register interest" to "Apply now".

GitHub Pages can’t receive form answers, so the form needs a service such as Formspree to send them to. Put that address in `applicationEndpoint`. The form stays locked until `applicationEndpoint`, `privacyNotice` and `codeOfConduct` are all filled in. It asks about dietary and access needs, which can reveal health or religion, so the privacy notice needs to cover that.

## Before you launch

- [ ] Final event name, web address and contact email
- [ ] Anthropic’s approval to use its name, the Claude name and any logos
- [ ] Application dates (in `apply.html`)
- [ ] Privacy notice and code of conduct
- [ ] Replace `WEB-ADDRESS` near the top of `index.html`, so shared links show the picture
- [ ] Delete the `noindex` line near the top of `index.html` and `apply.html`, so search engines can find the site

## Credits

The typefaces are Truculenta and Commissioner, both under the SIL Open Font License (see `assets/fonts/LICENCE.txt`). The picture of Old Billingsgate is drawn in code, in `assets/js/billingsgate.js`. Its sun and moon follow their real heights over London on 20–21 March 2027.
