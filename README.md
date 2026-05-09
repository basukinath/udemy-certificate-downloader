# Udemy Certificate Bulk Downloader

Download all your Udemy/Udemy Business certificates in bulk — no third-party tools, no extensions, no scrapers. Just your browser console.

## How It Works

This uses Udemy's internal API (the same one their website uses) to find all your certificates and download them as PDFs with proper course names.

## Requirements

- Google Chrome (or any Chromium-based browser)
- A Udemy or Udemy Business account with completed courses
- That's it!

## Instructions

### Step 1: Get Your Certificates List

1. Log in to your Udemy account in Chrome
2. Go to your courses page (e.g., `https://www.udemy.com/home/my-courses/learning/` or your Udemy Business URL)
3. Open the browser console: **Cmd + Option + J** (Mac) or **Ctrl + Shift + J** (Windows)
4. Copy the entire contents of `download_certificates.js` from this project
5. Paste it into the console and press **Enter**
6. Wait for it to finish (it will show progress)
7. It will automatically download a file called `all_udemy_certificates.html`

### Step 2: Download All PDFs

1. Open Chrome Settings → go to `chrome://settings/content/pdfDocuments`
2. Select **"Download PDFs instead of automatically opening them in Chrome"**
3. Set your preferred download location in Chrome Settings → Downloads
4. Open the `all_udemy_certificates.html` file in Chrome
5. Click **"Step 1: Download All PDFs"**
6. When Chrome asks "This site wants to download multiple files" → click **Allow**
7. Allow pop-ups if prompted (click the icon in the address bar)
8. Wait for all downloads to complete (progress is shown on the page)

### Step 3: Rename Files to Course Names

The PDFs download with UUID filenames (e.g., `UC-173234e8-0156-48d3-9dbf-eb54c2a64940.pdf`). To rename them:

1. Click **"Step 2: Get Rename Script"** on the HTML page
2. Move the downloaded `rename_certificates.sh` to the same folder as your PDFs
3. Open Terminal and run:

```bash
cd /path/to/your/downloads/folder
bash rename_certificates.sh
```

Done! All certificates are now named after their courses.

## For Udemy Business Users

If your company uses Udemy Business, your URL will be something like `https://yourcompany.udemy.com/home/my-courses/learning/`. The script works the same way — just make sure you're on your company's Udemy page when you run it.

## What Gets Downloaded

- **PDF certificates** for every completed course
- Also finds certificates for courses where the instructor added new content after you completed them (so completion shows less than 100% but the certificate still exists)
- An HTML file with links to all certificates (PDF, image, and web page versions)

## Notes

- The script adds delays between API calls to avoid rate limiting. If you get 503 errors, it will automatically wait and retry.
- No data is sent anywhere — everything runs locally in your browser.
- The S3 certificate links are public and permanent. You can re-download anytime using the HTML file.
- The HTML file works as a standalone reference — share it with anyone and they can download your certificates without logging in.

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Pop-ups blocked | Click the blocked pop-up icon in Chrome's address bar → Allow |
| "Multiple downloads" blocked | Click Allow when Chrome asks |
| PDFs open in browser instead of downloading | Change setting at `chrome://settings/content/pdfDocuments` |
| 503 errors during Step 1 | The script auto-retries. If persistent, wait a few minutes and run again |
| `permission denied` on rename script | Run with `bash rename_certificates.sh` instead of `./rename_certificates.sh` |
| Browser navigates to S3 page | Go back to your Udemy page and re-run the script |

## License

MIT — use it however you want.
