#include "BST.h"

void preOrderRekursif(adrNode root) {
  if (root != nullptr) {
    cout << "- " << root->info.namaWilayah << " (" << root->info.populasi
         << " jiwa)" << endl;
    preOrderRekursif(root->left);
    preOrderRekursif(root->right);
  }
}