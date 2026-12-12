# Radio Rx website

Two pages that work together:

- `index.html`: the cozy dark red and brown homepage. **Reapply makeup** switches to the horror page.
- `horror.html`: the retro horror page (Ward 13). The **Makeup wipe** button switches back to the cozy homepage.
- `about.html` and `about-horror.html`: the About page, in cozy and horror mode.
- `config.js`: **the only file you need to edit.** Your Discord link, Buy Me a Coffee link, AzuraCast address, next live show and ambient sounds.
- `station.js`: makes everything work (player, study timer, ambient mixer, exam countdown, focus mode, Pager Pete). You don't need to touch it.

## Put it online for free (GitHub Pages)

1. Make a free account at github.com.
2. Click **New repository**, name it `radiorx`, set it to **Public**, and create it.
3. Click **Add file > Upload files**, drag in every file from this folder, and click **Commit changes**.
4. Go to **Settings > Pages**. Under "Branch", pick `main` and `/ (root)`, then **Save**.
5. Wait a minute. Your site is live at `https://YOUR-USERNAME.github.io/radiorx/`.

(Neocities works too: make a free site at neocities.org and drag the same files in.)

## Fill in config.js

Open `config.js` (on GitHub: click the file, then the pencil icon) and fill in:

- `discordUrl`: your Discord invite link (set it to never expire).
- `coffeeUrl`: your Buy Me a Coffee page.
- `azuracastUrl` and `stationShortcode`: once AzuraCast is running. The site then shows the real song, artist, next song, listener count and whether you're live, and the play button streams the station. Your AzuraCast address needs to start with `https://`.
- `mixcloudUrl`: the link to a recorded show on Mixcloud (big-name songs are fine there, within Mixcloud's rules). When it's filled in, the player button plays that show, and a small Mixcloud player appears under it. Leave it blank to use the 24/7 AzuraCast stream.
- `nextShow`: when you'll be live next.
- `crewHours`: this week's crew study hours from your Discord study bot.
- `ambient`: MP3 loops for the mixer (rain, cafeteria, ward hum, fireplace). Put them in a `sounds` folder. Only use sounds you have the rights to, like CC0 sounds or ones you record yourself.

Until those are filled in, the site shows friendly defaults ("Radio Rx · Live 24/7").

## What works right now

- Study timer (25-minute focus, 5-minute break, auto-switches)
- Exam countdown (saved privately in each visitor's browser)
- Ambient mixer sliders (sound plays once you add MP3s in config.js)
- Focus mode
- Pager Pete's rotating tips
- Makeup wipe / Reapply makeup switching

## Still to connect

- **Live chat:** the chat box is a mockup. To make it real, sign up for WidgetBot (free), get the embed code for your Discord channel, and paste it in place of the sample messages in the chat section of each page.
- **Request a song:** turn on song requests in AzuraCast and link this button to your station's request page.
