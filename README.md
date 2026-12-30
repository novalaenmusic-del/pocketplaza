# Pocket Plaza

An original avatar hangout: dress up, walk around three rooms, chat with preset phrases.

## 1. Run the server
Install Node.js 18 or newer, then in this folder run:

    node server.js

Open http://localhost:8080 to play in a browser. Phones on the same Wi-Fi use
http://YOUR-COMPUTER-IP:8080.

## 2. Build the APK (pick one)
- **Android Studio:** open the `android` folder, then Build > Build APK(s).
- **GitHub (no install):** upload this whole folder to a new repository, including
  the hidden `.github` folder. Open the Actions tab, run "Build APK", and download
  `pocket-plaza-apk` when it finishes.

Install the APK, then type your server address when asked.

## Playing over the internet
Host `server.js` on a service that runs Node and gives you an https address,
and enter that address in the app. Players are kept in memory, so a restart
clears them, and you need to run a single copy of the server.

Names are picked at random and chat is preset phrases only, so strangers
cannot send each other personal messages.

## Dual screen (AYN Thor)
The game shows on the top screen and the menus on the bottom screen.
D-pad moves the highlight, A chooses, B jumps to the first row, L1/R1 change menus.
In a browser: arrow keys, Enter, Esc, Q and E.
