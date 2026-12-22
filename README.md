# Brasa

Brasa is a fictional wood-fired restaurant in East Austin. This static website includes a rotating photo gallery, a filterable menu with 12 items, suggested pairings, a family story, and a sample reservation form.

The form simulates a booking in the browser. It does not store guest details or send reservations. All restaurant information and AI-generated imagery are illustrative.

## Preview

Open `index.html` in a browser. The site includes its own fonts and images and requires no build step.

## Publish with GitHub Pages

1. [Create an empty GitHub repository](https://github.com/new), for example `brasa-website`. Leave the README, license, and .gitignore options unselected. Use a public repository for GitHub Free.
2. In the local repository folder, open a terminal. Replace the example URL below with the HTTPS URL of your new repository.

   ```sh
   git remote add origin https://github.com/YOUR-USERNAME/brasa-website.git
   git push -u origin main
   ```

   If you downloaded the ZIP instead, extract it first. Upload the extracted files and the whole `assets` folder directly to the root of your GitHub repository. Keep `index.html` at the top level.

3. In the repository on GitHub, open **Settings → Pages**. Choose **Deploy from a branch**, select **main** and **/(root)**, and click **Save**.
4. When the deployment finishes, open the site link shown under **Pages**. Future pushes to this branch update the site.

See GitHub's [guide to pushing a local repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/adding-locally-hosted-code-to-github) and [Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Customize

- `index.html` contains the page sections, restaurant story, and displayed hours.
- `style.css` controls colors, typography, layout, and transitions.
- `app.js` contains the menu, slideshow timing, and sample seating times. The demo enables full animation regardless of the device motion setting.
- `assets/` includes the imagery, logo, fonts, and font licenses. Keep these relative paths so the site works under a GitHub Pages project URL.
