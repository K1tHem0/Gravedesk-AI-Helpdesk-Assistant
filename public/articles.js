// The knowledge base. Every fix the site shows comes from this file.
// The AI can pick an article, but it can't write or change a step.
//
// words: used by the plain search when the AI isn't available.

export const ARTICLES = [
  {
    id: 'internet', title: 'Wi-Fi or internet not working', category: 'Network',
    words: ['wifi', 'wi-fi', 'internet', 'network', 'router', 'connection', 'disconnecting', 'dropping', 'offline', 'ethernet', 'online'],
    steps: [
      { id: 'internet-other', do: 'Check another device', how: 'Open a website on your phone using the same Wi-Fi, with mobile data turned off. If that fails too, the problem is the router or your provider, not your PC.' },
      { id: 'internet-router', do: 'Restart the router', how: 'Unplug the router from the wall, wait 30 seconds, then plug it back in. Give it about 5 minutes to reconnect. If this is a work or college network, skip this one.' },
      { id: 'internet-forget', do: 'Forget the Wi-Fi and join it again', how: 'Go to Settings > Network & internet > Wi-Fi > Manage known networks. Choose your network, click Forget, then connect again. You need the Wi-Fi password for this, so find it first.' },
      { id: 'internet-dns', do: 'Clear the saved web addresses', how: 'Open the Start menu, type cmd and press Enter. Paste this in and press Enter, then try a website.', command: 'ipconfig /flushdns' },
    ],
  },
  {
    id: 'no-power', title: 'Computer won’t turn on', category: 'Hardware',
    words: ['turn on', 'power', 'dead', 'start up', 'won’t start', 'wont start', 'won\'t start', 'nothing happens', 'power button', 'no lights'],
    steps: [
      { id: 'no-power-socket', do: 'Test the wall socket', how: 'Plug something else, like a lamp, into the same socket. If you use an extension lead, plug the PC straight into the wall.' },
      { id: 'no-power-switch', do: 'Check the cable and the back switch', how: 'Push the power cable firmly in at both ends. On a desktop PC, make sure the small switch on the back is set to I, not O.' },
      { id: 'no-power-drain', do: 'Drain the leftover power', how: 'Unplug the power cable. Hold the power button for 15 seconds, plug the cable back in and try again.' },
      { id: 'no-power-charge', do: 'If it’s a laptop, leave it charging', how: 'Plug in the charger and leave it for 30 minutes before you try again. Look for a charging light.' },
    ],
  },
  {
    id: 'no-display', title: 'Computer is on but the screen is blank', category: 'Hardware',
    words: ['black screen', 'blank screen', 'no signal', 'monitor', 'no display', 'screen is black', 'nothing on screen'],
    steps: [
      { id: 'no-display-cable', do: 'Check the monitor and its cable', how: 'Make sure the monitor’s power light is on. Unplug the video cable at both ends and push it back in firmly.' },
      { id: 'no-display-input', do: 'Check the monitor’s input', how: 'Press the input or source button on the monitor and pick the one your cable uses, such as HDMI 1 or DisplayPort.' },
      { id: 'no-display-port', do: 'Use the graphics card’s port', how: 'If your desktop has a graphics card, plug the cable into the lower row of ports on the back, not the ones near the USB sockets.' },
      { id: 'no-display-driver', do: 'Restart the graphics driver', how: 'Press Windows + Ctrl + Shift + B together. The screen may flicker and you may hear a beep. Your open work is safe.' },
    ],
  },
  {
    id: 'blue-screen', title: 'Blue screen or random restarts', category: 'Windows',
    words: ['blue screen', 'bsod', 'restarts', 'restarting', 'crashes randomly', 'stop code', 'keeps rebooting', 'your device ran into a problem'],
    steps: [
      { id: 'blue-screen-code', do: 'Write down the stop code', how: 'Next time it happens, take a photo of the screen. The stop code near the bottom tells support what failed.' },
      { id: 'blue-screen-unplug', do: 'Unplug anything new', how: 'Disconnect anything you added recently, such as a USB device or a dock, then use the PC as normal and see if it still happens.' },
      { id: 'blue-screen-update', do: 'Install Windows updates', how: 'Go to Settings > Windows Update > Check for updates. Install what it finds and restart.' },
      { id: 'blue-screen-sfc', do: 'Repair Windows files', how: 'Right-click the Start button and choose Terminal (Admin). Paste this in and press Enter. It can take 15 minutes, so leave it until it reaches 100%.', command: 'sfc /scannow' },
    ],
  },
  {
    id: 'slow', title: 'Computer is slow or freezing', category: 'Windows',
    words: ['slow', 'freezing', 'freezes', 'lag', 'laggy', 'lagging', 'takes forever', 'sluggish', 'not responding'],
    steps: [
      { id: 'slow-restart', do: 'Restart it', how: 'Save your work, then choose Start > Power > Restart. Use Restart and not Shut down, because Shut down doesn’t fully reset Windows on many PCs.' },
      { id: 'slow-task', do: 'Find what’s using it all', how: 'Press Ctrl + Shift + Esc to open Task Manager. Click the CPU heading, then Memory, to sort by each. Close any app of yours near the top that you don’t need.' },
      { id: 'slow-startup', do: 'Stop apps opening by themselves', how: 'In Task Manager, open Startup apps. Right-click anything you don’t need at startup and choose Disable. Leave security software on.' },
      { id: 'slow-space', do: 'Check your free space', how: 'Open File Explorer > This PC. If the C: drive’s bar is red, it’s nearly full, and that slows Windows down.' },
    ],
  },
  {
    id: 'storage', title: 'Storage is full', category: 'Windows',
    words: ['storage', 'disk full', 'disk space', 'no space', 'out of space', 'drive is full', 'low on space', 'c drive'],
    steps: [
      { id: 'storage-temp', do: 'Clear temporary files', how: 'Go to Settings > System > Storage > Temporary files. Look down the list and untick Downloads if you want to keep what’s in there, then click Remove files.' },
      { id: 'storage-bin', do: 'Empty the Recycle Bin', how: 'Open the Recycle Bin and check there’s nothing you want back. Then right-click it on the desktop and choose Empty Recycle Bin.' },
      { id: 'storage-apps', do: 'Remove big apps you don’t use', how: 'Go to Settings > Apps > Installed apps and sort by size. Uninstall games or apps you’re finished with.' },
    ],
  },
  {
    id: 'printer', title: 'Printer won’t print', category: 'Printing',
    words: ['printer', 'print', 'printing', 'paper', 'ink', 'toner', 'print queue'],
    steps: [
      { id: 'printer-ready', do: 'Check the printer itself', how: 'Make sure it’s on, has paper and ink, and shows no error on its screen. Turn it off and on again.' },
      { id: 'printer-chosen', do: 'Check you’re using the right printer', how: 'When you print, look at the printer name in the print window. It may be set to a different one, or to Microsoft Print to PDF.' },
      { id: 'printer-queue', do: 'Clear stuck print jobs', how: 'Go to Settings > Bluetooth & devices > Printers & scanners. Choose your printer, open the print queue and cancel everything in it. Then print again.' },
      { id: 'printer-again', do: 'Remove the printer and add it back', how: 'In Printers & scanners, choose your printer and click Remove. Then click Add device and pick it from the list.' },
    ],
  },
  {
    id: 'sound', title: 'No sound', category: 'Hardware',
    words: ['sound', 'audio', 'speakers', 'speaker', 'headphones', 'headset', 'can\'t hear', 'can’t hear', 'cant hear', 'volume', 'muted'],
    steps: [
      { id: 'sound-output', do: 'Pick the right output', how: 'Click the speaker icon by the clock, then the arrow next to the volume slider. Choose the speakers or headphones you’re using.' },
      { id: 'sound-mixer', do: 'Check the app isn’t muted', how: 'Right-click the speaker icon and choose Open volume mixer. Make sure the app’s volume is up.' },
      { id: 'sound-plug', do: 'Reconnect the headphones or speakers', how: 'Unplug them and try a different port. If they’re wireless, turn them off and on, and check they aren’t connected to your phone.' },
      { id: 'sound-trouble', do: 'Run the audio troubleshooter', how: 'Go to Settings > System > Sound. Next to “Troubleshoot common sound problems”, choose Output devices.' },
    ],
  },
  {
    id: 'camera-mic', title: 'Camera or microphone not working', category: 'Hardware',
    words: ['camera', 'webcam', 'microphone', 'mic', 'can’t hear me', 'can\'t hear me', 'cant hear me', 'can’t see me', 'can\'t see me', 'video call'],
    steps: [
      { id: 'camera-mic-switch', do: 'Look for a physical switch', how: 'Many laptops have a slider over the camera or a mute key with a light on it. Headsets often have a mute switch on the cable.' },
      { id: 'camera-mic-permission', do: 'Let the app use it', how: 'Go to Settings > Privacy & security, then Camera or Microphone. Turn access on, and check your app is on in the list below.' },
      { id: 'camera-mic-choice', do: 'Pick the right one in the app', how: 'Open the settings in your call app and look for audio or video devices. Choose the camera or microphone you want.' },
      { id: 'camera-mic-other', do: 'Close other apps using it', how: 'Only one app may be able to use the camera at a time. Close other call apps and browser tabs, then try again.' },
    ],
  },
  {
    id: 'usb', title: 'USB or Bluetooth device not found', category: 'Hardware',
    words: ['usb', 'bluetooth', 'mouse', 'keyboard', 'controller', 'not detected', 'not recognised', 'not recognized', 'pair', 'pairing', 'memory stick'],
    steps: [
      { id: 'usb-port', do: 'Try a different port or cable', how: 'Plug it straight into the PC and not through a hub. If it has a removable cable, try another. Some cables only charge.' },
      { id: 'usb-battery', do: 'If it’s wireless, check its power', how: 'Charge it or change the batteries, then turn it off and on.' },
      { id: 'usb-pair', do: 'If it’s Bluetooth, pair it again', how: 'Go to Settings > Bluetooth & devices. Remove the device, put it in pairing mode, then click Add device.' },
      { id: 'usb-restart', do: 'Restart with it unplugged', how: 'Unplug the device, restart the PC, then plug it in once you’re signed in.' },
    ],
  },
  {
    id: 'password', title: 'Can’t sign in or forgot a password', category: 'Account',
    words: ['password', 'sign in', 'login', 'log in', 'locked out', 'account', 'pin', 'forgot'],
    steps: [
      { id: 'password-caps', do: 'Check the keyboard', how: 'Make sure Caps Lock is off and Num Lock is on. Click the eye icon to see what you’re typing, if nobody’s watching.' },
      { id: 'password-reset', do: 'Reset it the official way', how: 'Type the service’s address yourself and use its “Forgot password” link. For a Microsoft account, that’s account.live.com/password/reset. Don’t use a reset link from a message you weren’t expecting.' },
      { id: 'password-work', do: 'If it’s a work or college account, ask IT', how: 'They have to reset it, and they’ll check who you are first. Never tell anyone your old password, even IT.' },
    ],
  },
  {
    id: 'app-crash', title: 'One app crashes or won’t open', category: 'Software',
    words: ['app', 'program', 'software', 'won’t open', 'won\'t open', 'wont open', 'keeps closing', 'crashing', 'game', 'error message'],
    steps: [
      { id: 'app-crash-end', do: 'Close it fully', how: 'Press Ctrl + Shift + Esc, find the app, right-click it and choose End task. You’ll lose anything unsaved in it. Then open it again.' },
      { id: 'app-crash-update', do: 'Update the app', how: 'Look for “Check for updates” in its menu. For Store apps, open Microsoft Store and go to Downloads or Library.' },
      { id: 'app-crash-repair', do: 'Repair it', how: 'Go to Settings > Apps > Installed apps. Click the three dots by the app and look for Advanced options or Modify, then Repair. Not every app has this.' },
      { id: 'app-crash-reinstall', do: 'Reinstall it', how: 'Back up anything saved in the app and check you know your sign-in. Then uninstall it and download it again from the official site.' },
    ],
  },
  {
    id: 'update', title: 'Windows Update stuck or failing', category: 'Windows',
    words: ['update', 'updates', 'updating', 'update failed', 'update stuck'],
    steps: [
      { id: 'update-wait', do: 'Give it time', how: 'Big updates can sit at one number for a long time. If the drive light is still flashing, leave it for up to 2 hours. Turning it off in the middle can damage Windows.' },
      { id: 'update-space', do: 'Check there’s room', how: 'Open File Explorer > This PC. Large updates need about 20 GB free on the C: drive.' },
      { id: 'update-trouble', do: 'Run the update troubleshooter', how: 'Go to Settings > System > Troubleshoot > Other troubleshooters. Next to Windows Update, click Run.' },
    ],
  },
  {
    id: 'heat', title: 'Overheating or loud fan', category: 'Hardware',
    words: ['hot', 'overheating', 'overheat', 'fan', 'loud', 'noisy'],
    steps: [
      { id: 'heat-air', do: 'Give it air', how: 'Put a laptop on a hard, flat surface, not a bed or your lap. Keep a desktop’s vents a hand’s width from the wall.' },
      { id: 'heat-task', do: 'Find what’s making it work hard', how: 'Press Ctrl + Shift + Esc and sort by CPU. Close any app of yours at the top that you don’t need.' },
      { id: 'heat-dust', do: 'Clear the dust', how: 'Shut it down and unplug it. Use short bursts of compressed air on the vents, from the outside.' },
    ],
  },
  {
    id: 'malware', title: 'Pop-ups or a possible virus', category: 'Security',
    words: ['virus', 'malware', 'pop-up', 'popup', 'popups', 'pop-ups', 'hacked', 'adware', 'infected', 'suspicious'],
    steps: [
      { id: 'malware-close', do: 'Don’t call or click', how: 'A web page that says your PC is infected and gives a phone number is a scam. Close the tab. If it won’t close, press Ctrl + Shift + Esc and end the browser.' },
      { id: 'malware-notify', do: 'Stop pop-ups from websites', how: 'In your browser’s settings, search for “notifications”. Remove any site you don’t recognize from the allowed list.' },
      { id: 'malware-scan', do: 'Run a full scan', how: 'Open Windows Security > Virus & threat protection > Scan options. Choose Full scan and click Scan now. It can take over an hour.' },
      { id: 'malware-offline', do: 'Run an offline scan', how: 'Save your work first, because the PC will restart. In Scan options, choose Microsoft Defender Antivirus (offline scan), then Scan now.' },
    ],
  },
];

export const findArticle = id => ARTICLES.find(a => a.id === id) || null;
