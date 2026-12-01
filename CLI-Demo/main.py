from list_store import (
    create_list,
    list_names,
    load_items,
    remove_list,
    save_items,
    validate_list_name,
)


USER_GREETING = "Hello Welcome to ListsAPlenty"


def what_method() -> None:
    print("1. Create list")
    print("2. Manage list")
    print("3. View all lists")
    print("4. Remove list")
    print("5. Exit")


def list_methods() -> None:
    print("1. Add item")
    print("2. View items")
    print("3. Remove item")
    print("4. Edit item")
    print("5. Tick done")
    print("6. Tick undone")
    print("7. Sort items by name")
    print("8. Back")


def choose_list() -> str | None:
    names = list_names()
    if not names:
        print("No lists found. Create a list first.")
        return None

    print("Available lists:")
    for index, name in enumerate(names, start=1):
        print(f"{index}. {name}")

    selection = input("Choose a list: ").strip()
    if selection.isdigit():
        index = int(selection) - 1
        if 0 <= index < len(names):
            return names[index]

    try:
        name = validate_list_name(selection)
    except ValueError as error:
        print(error)
        return None
    if name not in names:
        print("List not found.")
        return None
    return name


def print_items(name: str) -> list[dict[str, object]]:
    items = load_items(name)
    if not items:
        print("This list is empty.")
        return items

    print(f"\n{name}")
    for index, item in enumerate(items, start=1):
        text = str(item["item"])
        if item["completed"]:
            print(f"{index}. \033[9m{text}\033[0m [done]")
        else:
            print(f"{index}. {text}")
    return items


def choose_item(items: list[dict[str, object]], action: str) -> int | None:
    if not items:
        print("This list is empty.")
        return None

    selection = input(f"Choose an item to {action}: ").strip()
    if not selection.isdigit():
        print("Invalid item number.")
        return None

    index = int(selection) - 1
    if not 0 <= index < len(items):
        print("Invalid item number.")
        return None
    return index


def save_with_completed_at_bottom(name: str, items: list[dict[str, object]]) -> None:
    items.sort(key=lambda item: (
        bool(item["completed"]),
        str(item["item"]).casefold(),
    ))
    save_items(name, items)


def manage_list(name: str) -> None:
    managing = True

    while managing:
        print(f"\nManage list: {name}")
        list_methods()
        choice = input("Choose an option: ").strip()

        if choice == "1":
            item = input("Item name: ").strip()
            if not item:
                print("Item name cannot be empty.")
                continue
            items = load_items(name)
            items.append({"item": item, "completed": False})
            save_with_completed_at_bottom(name, items)
            print(f"Added '{item}'.")
        elif choice == "2":
            print_items(name)
        elif choice in {"3", "4", "5", "6"}:
            items = print_items(name)
            action = {
                "3": "remove",
                "4": "edit",
                "5": "tick done",
                "6": "tick undone",
            }[choice]
            index = choose_item(items, action)
            if index is None:
                continue

            if choice == "3":
                removed = str(items[index]["item"])
                del items[index]
                save_items(name, items)
                print(f"Removed '{removed}'.")
            elif choice == "4":
                edited = input("New item name: ").strip()
                if not edited:
                    print("Item name cannot be empty.")
                    continue
                items[index]["item"] = edited
                save_items(name, items)
                print(f"Updated item to '{edited}'.")
            elif choice == "5":
                items[index]["completed"] = True
                save_with_completed_at_bottom(name, items)
                print("Item marked done.")
            else:
                items[index]["completed"] = False
                save_with_completed_at_bottom(name, items)
                print("Item marked undone.")
        elif choice == "7":
            items = load_items(name)
            items.sort(key=lambda item: str(item["item"]).casefold())
            save_with_completed_at_bottom(name, items)
            print_items(name)
        elif choice == "8":
            managing = False
        else:
            print("Invalid option.")


def create_list_command() -> None:
    name = input("List name: ").strip()
    try:
        created = create_list(name)
    except (ValueError, FileExistsError) as error:
        print(error)
        return
    print(f"Created list '{created}'.")


def remove_list_command() -> None:
    name = choose_list()
    if name is None:
        return

    confirmation = input(f"Remove '{name}'? (y/N): ").strip().lower()
    if confirmation == "y":
        remove_list(name)
        print(f"Removed list '{name}'.")
    else:
        print("List not removed.")


def main() -> None:
    while True:
        print(f"\n{USER_GREETING}")
        what_method()
        choice = input("Choose an option: ").strip()

        if choice == "1":
            create_list_command()
        elif choice == "2":
            name = choose_list()
            if name is not None:
                manage_list(name)
        elif choice == "3":
            names = list_names()
            if not names:
                print("No lists found.")
            else:
                print("Lists:")
                for name in names:
                    item_count = len(load_items(name))
                    print(f"- {name} ({item_count} items)")
        elif choice == "4":
            remove_list_command()
        elif choice == "5":
            print("Goodbye.")
            return
        else:
            print("Invalid option.")


if __name__ == "__main__":
    main()
 