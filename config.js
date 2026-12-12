/*
  RADIO Rx SETTINGS
  This is the only file you need to edit. Fill in the quotes and save.
  Anything left blank just shows a friendly default on the site.
*/
window.RX_CONFIG = {
  // Your Discord invite link (Server Settings > Invites > Create, set "never expire")
  discordUrl: "https://discord.gg/am6at4A6qM",

  // Your Buy Me a Coffee page, e.g. "https://buymeacoffee.com/yourname"
  coffeeUrl: "",

  // AzuraCast: the address of your AzuraCast install and your station's short name.
  // Example: azuracastUrl: "https://radio.example.com", stationShortcode: "radio_rx"
  // With these filled in, the site shows the real song, artist, next song, listener
  // count and whether you are live, and the play button streams the station.
  azuracastUrl: "",
  stationShortcode: "",

  // Mixcloud: paste the link to your show, e.g. "https://www.mixcloud.com/radiorx/the-night-shift-episode-1/".
  // When this is filled in, the TV / player button plays your Mixcloud show instead of the 24/7 stream,
  // and Pager Pete announces the show's name. Leave it blank to use the 24/7 AzuraCast stream.
  mixcloudUrl: "",

  // Optional: a direct stream address if you are not using AzuraCast.
  streamUrl: "",

  // When AzuraCast isn't connected, should the site say the DJ is live?
  djLive: false,

  // Your next live show, shown on the site, e.g. day: "Friday", time: "11 PM"
  nextShow: { day: "Friday", time: "11 PM" },

  // Crew study hours this week (type the number from your Discord study bot).
  crewHours: "",

  // Ambient sounds for the mixer. Put MP3 loops in a "sounds" folder and list them here,
  // e.g. rain: "sounds/rain.mp3". Use sounds you have the rights to (CC0 or your own).
  ambient: { rain: "sounds/rain.mp3", cafe: "", hum: "", fire: "sounds/fire.mp3" }
};
