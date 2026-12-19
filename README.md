# Vibecord Download Website

This repository contains the official Vibecord download website.

## Files
- `index.html` — responsive download landing page for Android, Windows, macOS and Linux.

## Publish with GitHub Pages
1. Open the repository **Settings**.
2. Open **Pages** in the Code and automation section.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Choose branch `main` and folder `/(root)`, then save.
5. GitHub will show the published Pages URL when deployment is ready.

## Custom domain
After registering and configuring DNS for `vibecorddownload.org`, enter that domain in Settings → Pages → Custom domain and follow GitHub's DNS instructions. Do not add a CNAME until the domain's DNS is configured.

## Publishing installers
The platform cards are intentionally marked “Coming soon” until real, tested installer files exist. Publish signed/release-ready builds in GitHub Releases, then update the corresponding buttons in `index.html` to point to those release assets. Do not link users to files that have not been uploaded and tested.

## Feedback email
The feedback form UI is included. To deliver messages to a real inbox, configure a form/email service or a server endpoint and set its destination address. A static GitHub Pages site cannot securely send email by itself. Never put private email-service API keys in this public repository.
