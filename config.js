/*
  Roadmap Dictionary: settings
  ----------------------------
  Paste the address of your Google Apps Script "Web app" between the quotes.
  It looks like: https://script.google.com/macros/s/AKfy.../exec

  Leave it empty ("") and the app still works as a plain dictionary,
  just without homework and tracking.

  appLink: the start of a link that opens one lesson in the Telegram app. The app adds the lesson
  code, for example ...?startapp=B1-5C (A2+ is written A2p). Used by the share button of a lesson
  and the QR codes on the handouts. It opens the address set in @BotFather → Main App.
*/
window.ROADMAP_CONFIG = {
  apiUrl: "https://script.google.com/macros/s/AKfycbxLhdwN1r2KZK0dNYA6aPuY6okc0XEtsZQhRXi3fyVvu2bNin2dSiG9CdO1fXSyiJXD-Q/exec",
  appLink: "https://t.me/registan_roadmap_bot?startapp="
};
