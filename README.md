# DualSense Doctor

**English** | [Русский](README.ru.md)

**Does your DualSense wake your PC, then disconnect a few seconds later?** DualSense Doctor is a Decky Loader plugin that helps restore the Bluetooth connection after sleep and gives Steam time to recognize the controller. Recovery runs automatically. The plugin has been tested with a DualSense and a DualSense Edge over Bluetooth on a desktop PC running SteamOS.

**Seeing Xbox button prompts while playing with a DualSense?** Some games default to Xbox prompts even though they also support PlayStation icons. The plugin lets you try different launch settings for each game to find one that shows the PlayStation prompts.

## Installation

1. Download `DualSenseDoctor.zip` from the [releases page](https://github.com/MSPortnov/DualSenseDoctor/releases).
2. In Decky Loader settings, enable developer mode, choose **Install plugin from ZIP**, and select the downloaded file.
3. Open **DualSense Doctor** in Decky’s Quick Access menu. The default settings enable recovery after sleep.

## If the controller disconnects after sleep

Sometimes the controller wakes the PC and Steam shows a connection notification, but a few seconds later the connection drops. In other cases the controller stays connected, but the light bar returns to its default color or the buttons perform the wrong actions.

On wake, the plugin helps establish the connection and gives Steam time to open the controller. If Steam misses the controller or opens it incorrectly, the plugin can reconnect its driver. **Bluetooth: reconnect after sleep** shows whether the system detected the controller, whether Steam recognized it, and what the plugin did. The result stays in the menu until the next connection.

Allow a few seconds for the controller to connect after wake.

## Choosing a setup for PlayStation button prompts

Open **Set up games** and select your game. If it supports DualSense, start with **Native support**. Select **Launch game** and check the button prompts in a menu or tutorial. For a game designed for a PS4 controller, try DualShock 4 emulation. Each setup takes effect immediately in Steam for that game.

| When to use it | Setup |
| --- | --- |
| The game has built-in DualSense support | **Native support**. The game handles the controller directly with Steam Input off. |
| A Proton game doesn’t detect the DualSense in native mode | **`PROTON_DISABLE_HIDRAW=1`**. The game receives input through SDL. |
| The game supports a PS4 controller | **DualShock 4 emulation**. The game sees your DualSense as a DualShock 4. Requires GE-Proton 11-4 or newer to be installed. |
| You want to use your Steam controller layout for this game | **Steam Input only**. Steam handles the button mapping. |

The plugin sets the game’s launch options and turns Steam Input on or off for that game. For DualShock 4 emulation, it also selects a compatible installed version of GE-Proton.

| Plugin menu | Bluetooth settings | Game setup |
| --- | --- | --- |
| ![Plugin sections in Decky’s Quick Access menu](assets/screenshots/panel.jpeg) | ![Bluetooth recovery options](assets/screenshots/bluetooth-settings.jpeg) | ![Choosing a controller setup for a game](assets/screenshots/game-setup.jpeg) |

## Reporting a problem

If the issue keeps happening, enable **Bluetooth settings → Action journal** before the next sleep. After the problem occurs, choose **Collect Bluetooth report**. The plugin saves a short report named `dualsense-doctor-DATE-summary.txt` and a full `.tar.gz` archive in your SteamOS home folder. Include your controller model, the wake time, and what happened when the controller connected. [Report an issue on GitHub](https://github.com/MSPortnov/DualSenseDoctor/issues)

The journal is off by default. Turning it off after testing deletes saved connection history. Each new report replaces the previous one. Bluetooth addresses are partially masked, but the report contains system logs. Review it before sharing it publicly.

<details>
<summary>How recovery works and why the plugin needs root</summary>

The plugin can request an early connection if the system hasn’t created an input device yet. This setting also disables autosuspend for the Bluetooth adapter. Turning it off or unloading the plugin restores the previous value. If a request from the controller is lost during wake, the plugin can reply over Bluetooth to help keep the connection alive.

To give Steam time to wake up, the plugin briefly detaches the controller driver. By default it reattaches the driver two seconds after the connection starts. It can increase that delay automatically after repeated problems. Managing the driver, changing adapter power settings, and running low-level Bluetooth diagnostics require root privileges.

</details>

<details>
<summary>Building from source and collecting diagnostics over SSH</summary>

Building requires Node.js 18+ and pnpm 9.

```bash
pnpm install --frozen-lockfile
pnpm run build
python3 -m unittest discover -s tests
```

To install on the SteamOS PC itself, run `bash update.sh`. To install from a Mac or Linux computer, run `bash deploy.sh ADDRESS` with the address of your SteamOS PC. The scripts install Node.js and pnpm in your home folder if needed.

```bash
bash deploy.sh ADDRESS fetch  # fresh report and archive in ~/Downloads
bash deploy.sh ADDRESS logs   # Decky and plugin logs in ~/Downloads/dsd-diag.txt
```

</details>

## License

Copyright (C) 2026 MSPortnov. [GNU General Public License v3.0](LICENSE).
