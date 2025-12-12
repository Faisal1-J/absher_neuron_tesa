# Clean Next.js cache and restart
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
npm run dev

Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
npm run dev

