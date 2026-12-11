#include "BST.h"

void preOrderIteratif(adrNode root) {
  adrNode curr = root;
  while (curr != nullptr) {
    if (curr->left == nullptr) {
      cout << "- " << curr->info.namaWilayah << " (" << curr->info.populasi
           << " jiwa)" << endl;
      curr = curr->right;
    } else {
      adrNode pred = curr->left;
      while (pred->right != nullptr && pred->right != curr) {
        pred = pred->right;
      }

      if (pred->right == nullptr) {
        cout << "- " << curr->info.namaWilayah << " (" << curr->info.populasi
             << " jiwa)" << endl;
        pred->right = curr;
        curr = curr->left;
      } else {
        pred->right = nullptr;
        curr = curr->right;
      }
    }
  }
}