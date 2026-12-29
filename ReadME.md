# Emmanuel Aboah Boateng, Ph.D.

[Portfolio](https://emmanuelaboah.github.io/) · [Research](https://emmanuelaboah.github.io/research.html) · [Projects](https://emmanuelaboah.github.io/projects.html) · [Talks & Writing](https://emmanuelaboah.github.io/writing.html)

My personal site brings together my work on AI agents, search, language model post-training and anomaly detection. GitHub Pages serves the static HTML from the repository root. The site has no build step or runtime dependencies.

## Preview and check

Run these commands from the repository root with Python 3.10 or newer.

```sh
python3 _checks/check_site.py
python3 -m http.server 8087 --bind 127.0.0.1
```

Visit [the local site](http://127.0.0.1:8087/) and stop the server with Ctrl+C. The offline check verifies internal links, asset paths, fragment targets, canonical URLs, structured data and sitemap entries.

## Page guide

| Source | Contents |
| --- | --- |
| [index.html](index.html) | Profile, featured research and navigation |
| [intro.html](intro.html) | About |
| [research.html](research.html) | Publications, figures, patent applications and technical reports |
| [work.html](work.html) | Experience, education and professional service |
| [honors.html](honors.html) | Honors and awards |
| [projects.html](projects.html) | Machine learning, software, hardware and the interactive threshold example |
| [writing.html](writing.html) | Conference presentations and engineering writing |

The HTML contains the text and links. Shared [styles](assets/portfolio/site.css) and [behavior](assets/portfolio/site.js) handle navigation and dialogs. Each section loads its own additional styles and scripts as needed. The EMNLP overview loads on demand using a compact WebM copy with the [original ACL Anthology video](https://aclanthology.org/2026.emnlp-industry.182.mp4) as a fallback.

Keep publication metadata in sync with the visible titles, links and full author lists in [research.html](research.html). The optimized images live in [assets/images](assets/images/). Published image URLs under [images](images/) remain available for existing references.

The original AI and hardware URLs lead to the corresponding sections of Projects. [Legacy navigation](assets/portfolio/legacy.js) also handles bookmarks from earlier versions of the site. When adding a page, update the navigation, [sitemap](sitemap.xml) and [site checks](_checks/check_site.py).

The visual design adapts [Phantom by HTML5 UP](https://html5up.net/phantom) under [CC BY 3.0](LICENSE.txt).
