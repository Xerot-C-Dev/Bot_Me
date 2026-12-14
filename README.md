# Pulse — personal news + assistant (Vercel)

1. Create a GitHub repo, upload this folder's contents.
2. vercel.com -> Add New -> Project -> import the repo -> Deploy. (No settings needed.)
3. Open the URL. Add topics, pick intervals, click "Enable alerts".
4. Phone: open the URL -> "Add to Home Screen" (iPhone: required for alerts, iOS 16.4+).

Optional AI (summaries + Ask tab): in Vercel -> Settings -> Environment Variables add
  ANTHROPIC_API_KEY  = your key
  ACCESS_KEY         = any password you choose (stops strangers using your key)
then redeploy.
