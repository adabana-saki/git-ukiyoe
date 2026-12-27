<img src="gallery/moss-fern.svg" width="100%" alt="A woodblock print at dusk: a mountain range over the sea, two bands of mist, five small boats and a pine">

# git-ukiyoe

**Your year on GitHub, as a woodblock print.**

The fifty-two weeks become a mountain range. The busiest week wears snow, mist lies over the weeks you rested, and the sky is the hour you work most. One print per person, printed again every day on your profile.

**[Carve your print →](https://adabana-saki.github.io/git-ukiyoe/)** No install, no sign-in. Type a GitHub name.

[English](README.md) · [日本語](README.ja.md)

<table>
<tr><td width="50%"><img src="gallery/octo-crafter.svg" alt="A daytime print with a red sun and one band of mist"></td><td width="50%"><img src="gallery/night-owl.svg" alt="A night print with a moon and stars"></td></tr>
<tr><td width="50%"><img src="gallery/early-bird.svg" alt="A dawn print where a long rest lies under mist"></td><td width="50%"><img src="gallery/ja.svg" alt="The dusk print with Japanese words"></td></tr>
</table>

## How to read a print

| You see | It means |
|---|---|
| **The far mountains** | Your fifty-two weeks, left to right. The busier the week, the higher the ridge |
| **Snow** | Your busiest week of the year |
| **Mist** | A long rest. Nothing is missing there. It is only out of sight |
| **The sky** | The hour you work most: dawn, day, dusk, or night with a moon and stars |
| **The near hills** | Your twelve months |
| **Boats** | One for each project you touched this month, up to six |
| **Birds** | One for every three days of your current run |
| **The cartouche and the seal** | The year, and your initial |

## Put it on your profile

The [page](https://adabana-saki.github.io/git-ukiyoe/) writes both of these for you. By hand:

1. In your profile repository (`your-name/your-name`), add `.github/workflows/ukiyoe.yml`:

```yaml
name: ukiyoe
on:
  schedule: [{ cron: "37 4 * * *" }]
  workflow_dispatch:
  push: { paths: [.github/workflows/ukiyoe.yml] }
permissions:
  contents: write
jobs:
  print:
    runs-on: ubuntu-latest
    steps:
      - uses: adabana-saki/git-ukiyoe@v1
        with:
          timezone: Europe/Paris
```

2. Add this to your `README.md`, with your login in place of both `YOU`s:

```markdown
![My year as a woodblock print](https://raw.githubusercontent.com/YOU/YOU/ukiyoe/ukiyoe.svg)
```

The print goes to a branch of its own called `ukiyoe`. It is an animated SVG with no JavaScript, no outside fonts and no tracking, made by a GitHub Action in your own repository. Only public activity is read.

### Options

| Input | Default | What it does |
|---|---|---|
| `timezone` | `UTC` | Where you live, such as `Asia/Tokyo`. It decides the sky |
| `sky` | from your hours | `dawn`, `day`, `dusk` or `night` |
| `mist` | `14` | How many quiet days in a row bring mist, from 7 to 90 |
| `lang` | `en` | `en` or `ja` |
| `name` | the login | The name written under the print |
| `user` | repository owner | Whose year to print |
| `branch` | `ukiyoe` | Where the picture goes. **The branch is replaced on every run** |

## About the style

This is a new drawing in the manner of nineteenth-century Japanese landscape prints: flat colour, a graded sky, bands of mist, a red sun, and a title cartouche with a seal. It copies no particular print.

If it made your year look better than a grid of squares, a ⭐ helps other people find it. Its sister project, [git-kintsugi](https://github.com/adabana-saki/git-kintsugi), mends the same year in gold.

## License

Code: [MIT](LICENSE). The lettering is outlined from Shippori Mincho and Zen Kaku Gothic New, under the [SIL Open Font License](licenses).
