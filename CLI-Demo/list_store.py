import csv
from pathlib import Path
from typing import Iterable


LIST_LOCATION = Path(__file__).resolve().parent / "Lists"
FIELD_NAMES = ["item", "completed"]


def validate_list_name(name: str) -> str:
    name = name.strip()
    if not name:
        raise ValueError("List name cannot be empty.")
    if name in {".", ".."} or "/" in name or "\\" in name:
        raise ValueError("List name cannot contain folders or path separators.")
    if any(character in name for character in ("\n", "\r", "\0")):
        raise ValueError("List name contains invalid characters.")
    if len(name) > 100:
        raise ValueError("List name must be 100 characters or fewer.")
    if name.lower().endswith(".csv"):
        name = name[:-4].rstrip()
    if not name:
        raise ValueError("List name cannot be empty.")
    return name


def list_path(name: str) -> Path:
    return LIST_LOCATION / f"{validate_list_name(name)}.csv"


def ensure_storage() -> None:
    LIST_LOCATION.mkdir(parents=True, exist_ok=True)


def list_names() -> list[str]:
    ensure_storage()
    names = [
        path.stem
        for path in LIST_LOCATION.glob("*.csv")
        if path.is_file()
    ]
    return sorted(names, key=str.casefold)


def create_list(name: str) -> str:
    ensure_storage()
    name = validate_list_name(name)
    path = list_path(name)
    if path.exists():
        raise FileExistsError(f"A list named '{name}' already exists.")

    with path.open("w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, fieldnames=FIELD_NAMES)
        writer.writeheader()
    return name


def load_items(name: str) -> list[dict[str, object]]:
    path = list_path(name)
    if not path.exists():
        raise FileNotFoundError(f"List '{validate_list_name(name)}' does not exist.")

    items: list[dict[str, object]] = []
    with path.open("r", newline="", encoding="utf-8") as file:
        reader = csv.DictReader(file)
        if reader.fieldnames != FIELD_NAMES:
            raise ValueError(f"Invalid CSV format in '{path.name}'.")
        for row in reader:
            item = (row.get("item") or "").strip()
            if not item:
                continue
            completed = (row.get("completed") or "").strip().lower()
            items.append({
                "item": item,
                "completed": completed in {"true", "1", "yes"},
            })
    return items


def save_items(name: str, items: Iterable[dict[str, object]]) -> None:
    ensure_storage()
    path = list_path(name)
    if not path.exists():
        raise FileNotFoundError(f"List '{validate_list_name(name)}' does not exist.")

    temporary_path = path.with_suffix(".csv.tmp")
    with temporary_path.open("w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, fieldnames=FIELD_NAMES)
        writer.writeheader()
        for item in items:
            text = str(item["item"]).strip()
            if text:
                writer.writerow({
                    "item": text,
                    "completed": str(bool(item["completed"])).lower(),
                })
    temporary_path.replace(path)


def remove_list(name: str) -> None:
    path = list_path(name)
    if not path.exists():
        raise FileNotFoundError(f"List '{validate_list_name(name)}' does not exist.")
    path.unlink()

