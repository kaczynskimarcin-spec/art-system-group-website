# ART SYSTEM GROUP

I built a website for a Polish company that installs security systems, networks and electrical wiring. The site is available in Polish, English and German.

[Visit the website](https://artsystem-group.pl/)

![ART SYSTEM GROUP homepage with a 3D security camera](docs/screenshots/home.jpg)

My favorite detail is the camera. I modeled it in Blender and rendered a sequence of frames. As you move the cursor, JavaScript picks the matching frame and draws it on a canvas.

<table>
  <tr>
    <td width="79%"><img src="docs/screenshots/projects.jpg" alt="Installation gallery with a lift, network rack, intercom and card reader"></td>
    <td width="21%"><img src="docs/screenshots/mobile.jpg" alt="Homepage on a phone"></td>
  </tr>
</table>

Built with HTML, CSS and vanilla JavaScript. No build step required.

## Run locally

From the repository root, start a local server with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the Polish homepage](http://127.0.0.1:8000/), [English version](http://127.0.0.1:8000/en/) or [German version](http://127.0.0.1:8000/de/).

## Deployment

The [cPanel configuration](.cpanel.yml) copies assets before HTML and updates the ART SYSTEM block in [the Apache configuration](.htaccess). The local Python server serves static files only. It does not apply Apache redirects, headers or caching rules.
