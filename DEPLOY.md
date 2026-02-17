# Deployment Guide

Since the GitHub CLI (`gh`) is not installed, please follow these steps to push your code and deploy.

## 1. Create a Repository on GitHub

1.  Go to [GitHub.com/new](https://github.com/new).
2.  Name your repository (e.g., `pdf-preview`).
3.  Keep it **Public** (required for free GitHub Pages).
4.  Do **not** initialize with README, .gitignore, or License (we have local code).
5.  Click **Create repository**.

## 2. Push Your Code

Copy the commands from the "…or push an existing repository from the command line" section on GitHub, or use the ones below (replace `<YOUR_USERNAME>`):

```bash
git remote add origin https://github.com/<YOUR_USERNAME>/pdf-preview.git
git branch -M main
git push -u origin main
```

## 3. Deploy

### Option A: Vercel (Recommended)
1.  Go to [Vercel.com](https://vercel.com) and log in.
2.  Click **Add New...** > **Project**.
3.  Import your `pdf-preview` repository.
4.  Click **Deploy**.

### Option B: GitHub Pages
1.  In your GitHub repository, go to **Settings** > **Pages**.
2.  Under **Build and deployment** > **Source**, select **Deploy from a branch**.
3.  Select **main** branch and **/(root)** folder.
4.  Click **Save**.

Your URL will be `https://<username>.github.io/pdf-preview/`.

---

## 4. Usage

Once deployed, append your base64 S3 URL:

`https://your-site-url.com/?s3Url=<BASE64_STRING>`
