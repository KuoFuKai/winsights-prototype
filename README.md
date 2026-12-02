# Winsights prototype

A human-centered Winsights website redesign prototype for Cornell Tech HCI & Design.

Unofficial educational design prototype created for Cornell Tech HCI & Design. Not affiliated with or operated by Winsights.

Lifestyle photography is AI-generated and illustrative. It does not depict actual members, patients, researchers, or study participants. The starburst is a proposed prototype mark.

## Local development

Run npm ci, then npm run dev. To check production locally, run npm run build, npx playwright install chromium, and npm test.

## Deployment

In the repository’s Settings → Pages, choose GitHub Actions as the source. Pushes to main and manual runs of Deploy GitHub Pages build and publish the static site. The Pages build uses /winsights-prototype/ with hash routes, so shared links such as /winsights-prototype/#/research work on refresh.

[Live prototype](https://kuofukai.github.io/winsights-prototype/)

