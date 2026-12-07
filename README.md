# AstroNexus

**A space technology learning hub for student teams and curious builders.**

AstroNexus brings a live spaceflight news feed, introductory spacecraft systems modules, and a small mission calculator into one accessible, responsive website. It is an early open-source project intended to help a student space club organize its learning and share useful starting points.

## What is here

- **Space news:** Recent headlines from the [Spaceflight News API](https://api.spaceflightnewsapi.net/v4/docs/), with links back to each publisher and agency links when the feed is unavailable.
- **Learning paths:** Six introductory modules covering orbital mechanics, electrical power, attitude control, onboard computing, communications, and spacecraft structures.
- **Mission tool:** A circular Earth-orbit calculator for orbital speed, radius, period, and revolutions per day.
- **Responsive interface:** A compact desktop dashboard that also works on small screens, with keyboard navigation and reduced-motion support.

## Run it

No build step or package install is required. Open **index.html** in a browser, or serve this folder with any static file server. The news panel requests the public SNAPI v4 articles endpoint; if that request fails, the app shows clearly labeled agency links.

## Calculation notes

The orbital calculator uses a two-body circular-orbit model with Earth’s mean radius set to 6,371 km and gravitational parameter set to 398,600.4418 km³/s². It does not model drag, Earth’s oblateness, third-body effects, launch constraints, or mission operations. Treat outputs as learning estimates, not design values.

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for a short guide. Suggestions for new learning modules should link to primary sources and state the intended audience.

## License and data

The AstroNexus code and original documentation are available under the MIT License; see [LICENSE](LICENSE). News articles remain the property of their publishers. AstroNexus links to publisher pages and credits the [Spaceflight News API](https://www.spaceflightnewsapi.net/), which aggregates the headlines.

## Project status

This is an early static prototype. It does not have accounts, a backend, user-submitted content, or a verified launch calendar. See [ROADMAP.md](ROADMAP.md) for planned work.

