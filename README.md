# VidDown Pro - Video Downloader
## Developed by Ktec Solutions - Kavindu Nilanga Lyr

### Deploy to Netlify

1. Push code to GitHub
2. Connect GitHub repo to Netlify
3. Build settings:
   - Build command: `npm install`
   - Publish directory: `public`
   - Functions directory: `netlify/functions`
4. Add environment variables in Netlify dashboard:
   - `RAPIDAPI_KEY` (optional, for Facebook)

### Local Development

```bash
npm install
npm run dev