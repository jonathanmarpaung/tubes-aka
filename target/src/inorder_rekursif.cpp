#include "BST.h"

void inOrderRekursif(adrNode root) {
  if (root != nullptr) {
    inOrderRekursif(root->left);
    cout << "- " << root->info.namaWilayah << " (" << root->info.populasi
         << " jiwa)" << endl;
    inOrderRekursif(root->right);
  }
}