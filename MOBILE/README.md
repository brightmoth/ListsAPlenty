# ListsAPlenty Mobile Test

This is a mobile-first installable web app prototype. It runs in a desktop browser for testing and can be installed from supported browsers. It stores data in browser `localStorage` under a key separate from the `WEB` demo. It has no server-side storage, sync, or import/export.

## Test on a PC

From the repository root, run:

```bash
python3 -m http.server 8001 --directory MOBILE
```

Open [http://localhost:8001](http://localhost:8001). Use the browser's responsive/device emulation to preview a phone-sized screen. The app can also be installed from browsers that offer PWA installation.

## Test on a phone on the same network

Run the server with `--bind 0.0.0.0`, then open `http://<your-computer-local-ip>:8001` on the phone. The computer and phone must be on the same network. For service-worker/offline and install support on a phone, browsers generally require HTTPS; use a secure host for that test.

Data is local to each browser/device. Clearing that browser's site data removes its lists.

For instructions to package this prototype as an Android APK without hosting it, see the [Android APK guide](./APK_GUIDE.md).
