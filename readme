# ListsAPlenty

ListsAPlenty is a local-first list manager. Create multiple lists, add and edit items, mark items as complete, and sort them by name.

## Project versions

| Folder | Description | Run |
| --- | --- | --- |
| [`CLI-Demo/`](./CLI-Demo/) | Command-line demo. Lists are stored as CSV files in `CLI-Demo/Lists/`. | `python3 CLI-Demo/main.py` |
| [`WEB/`](./WEB/) | Browser-based web demo. Lists are stored in that browser's local storage. | `python3 -m http.server 8000 --directory WEB` |
| [`MOBILE/`](./MOBILE/) | Mobile-first installable web-app prototype. It runs in a browser and stores lists locally on that device. | `python3 -m http.server 8001 --directory MOBILE` |

For the web and mobile demos, open `http://localhost:8000` or `http://localhost:8001` after starting the corresponding server. Stop the server with `Ctrl+C`.

## Features

- Create and manage multiple lists.
- Add, edit, and remove items.
- Mark items complete or incomplete.
- Completed items are crossed out and sorted below incomplete items.
- List data stays local to the CLI, browser, or mobile app; the versions do not sync with one another.

## Testing

Run the CLI storage tests with:

```bash
python3 -m unittest discover -s CLI-Demo -v
```

## Deployment

- [Deploy the web demo](./DEPLOYMENT.md) on openSUSE with Nginx and DuckDNS.
- [Build the mobile prototype as an Android APK](./MOBILE/APK_GUIDE.md) to install and use it without hosting.

## Syncing

Cloud and cross-device syncing are not currently planned. Each version has its own local storage; there are no import/export features.

## AI use

AI was used in the creation of this application.
