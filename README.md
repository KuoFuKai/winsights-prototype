# Winsights prototype

A human-centered Winsights website redesign prototype for Cornell Tech HCI & Design.

Unofficial educational design prototype created for Cornell Tech HCI & Design. Not affiliated with or operated by Winsights.

Lifestyle photography is AI-generated and illustrative. It does not depict actual members, patients, researchers, or study participants. The Connection Mark is a proposed prototype identity.

## Local development

Run npm ci, then npm run dev. To check production locally, run npm run build, npx playwright install chromium, and npm test.

## Deployment

In the repository’s Settings → Pages, choose GitHub Actions as the source. Pushes to main and manual runs of Deploy GitHub Pages build and publish the static site. The Pages build uses /winsights-prototype/ with hash routes, so shared links such as /winsights-prototype/#/research work on refresh.

[Live prototype](https://kuofukai.github.io/winsights-prototype/)


## Peer-critique redesign

The proposed Connection Mark uses two open loops around a shared point. Light and dark SVG variants, vector icons, and horizontal wordmarks are in public/brand. The site uses Inter at 18 px on desktop and 16 px on mobile, with 16 px actions and navigation. Sage denotes community, blue supports research, yellow highlights the founder story, and deep teal emphasizes trust and data stewardship.

