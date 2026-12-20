# Vibecord Download Website

This repository contains the Vibecord download website.

## Publish with GitHub Pages

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, choose **GitHub Actions**.
3. The workflow at `.github/workflows/pages.yml` deploys the site automatically after pushes to `main`.
4. When the workflow succeeds, GitHub shows the published URL in **Settings → Pages**.

## Downloads

The website checks the latest GitHub Release in this repository and automatically enables platform buttons when matching installer assets are attached.

Attach release files with names that clearly identify their platform, for example:
- Android: `.apk` or a filename containing `android`
- Windows: `.exe`, `.msi`, or a filename containing `windows`
- macOS: `.dmg`, `.pkg`, or a filename containing `macos`
- Linux: `.AppImage`, `.deb`, `.rpm`, or a filename containing `linux`

Do not publish an installer until it has been built and tested. Until then, the website will show that no installer is available.

## Feedback

The feedback form currently prepares/copies a message. Direct email delivery requires connecting a real form service or server endpoint. Do not put private API keys in this public repository.

## Custom domain

To use `vibecorddownload.org`, first register the domain and configure its DNS with your domain provider. Then enter it under **Settings → Pages → Custom domain** and follow GitHub's DNS instructions. The domain is not configured by this repository alone.
