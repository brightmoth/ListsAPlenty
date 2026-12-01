import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import list_store


class ListStoreTests(unittest.TestCase):
    def setUp(self):
        self.temporary_directory = tempfile.TemporaryDirectory()
        self.storage_patch = patch.object(
            list_store,
            "LIST_LOCATION",
            Path(self.temporary_directory.name),
        )
        self.storage_patch.start()

    def tearDown(self):
        self.storage_patch.stop()
        self.temporary_directory.cleanup()

    def test_create_load_save_and_remove_items(self):
        list_store.create_list("Groceries")
        list_store.save_items("Groceries", [
            {"item": "Buy milk", "completed": False},
            {"item": "Pay bills", "completed": True},
        ])

        items = list_store.load_items("Groceries")

        self.assertEqual(items, [
            {"item": "Buy milk", "completed": False},
            {"item": "Pay bills", "completed": True},
        ])

        list_store.remove_list("Groceries")
        self.assertEqual(list_store.list_names(), [])

    def test_csv_names_with_commas_are_preserved(self):
        list_store.create_list("Shopping")
        list_store.save_items("Shopping", [
            {"item": "Milk, bread, and eggs", "completed": False},
        ])

        self.assertEqual(
            list_store.load_items("Shopping"),
            [{"item": "Milk, bread, and eggs", "completed": False}],
        )

    def test_invalid_list_name_is_rejected(self):
        with self.assertRaises(ValueError):
            list_store.create_list("../Shopping")


if __name__ == "__main__":
    unittest.main()
