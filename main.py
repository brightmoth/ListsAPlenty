# Imports

# Defined Functions
run_time = True
user_greeting = "Hello Welcome to ListsAPlenty"
# Write new lists to list and edit the list that has been selected in the lists folder
list_location = Lists


def what_method():
    print("1. Create list")
    print("2. Manage list")
    print("3. View all lists")
    print("4. Remove list")
    print("5. Exit")


def list_methods():
    print("1. Add item")
    print("2. View items")
    print("3. Remove item")
    print("4. Edit item")
    print("5. Tick done")
    print("6. Tick undone")
    print("7. Sort items by name")
    print("8. Back")


def manage_list():
    managing = True

    while managing:
        print("Manage list")
        list_methods()

        choice = input("Choose an option: ").strip()

        if choice == "1":
            print("Add item - complete")
        if choice == "2":
            print("View items - complete")
        if choice == "3":
            print("Remove item - complete")
        if choice == "4":
            print("Edit item - complete")
        if choice == "5":
            print("Tick done - complete")
        if choice == "6":
            print("Tick undone - complete")
        if choice == "7":
            print("Sort items by name - complete")
        if choice == "8":
            print("Back - complete")
            managing = False
        if choice not in ["1", "2", "3", "4", "5", "6", "7", "8"]:
            print("Invalid option.")


def main():
    global run_time

    while run_time:
        print(user_greeting)
        what_method()

        choice = input("Choose an option: ").strip()

        if choice == "1":
            print("Create list - complete")
        if choice == "2":
            print("Manage list - complete")
            manage_list()
        if choice == "3":
            print("View all lists - complete")
        if choice == "4":
            print("Remove list - complete")
        if choice == "5":
            print("Exit - complete")
            run_time = False
        if choice not in ["1", "2", "3", "4", "5"]:
            print("Invalid option.")


if __name__ == "__main__":
    main()
    
 