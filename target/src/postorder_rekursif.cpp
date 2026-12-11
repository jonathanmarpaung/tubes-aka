#include "BST.h"

void postOrderRekursif(adrNode root) {
  if (root != nullptr) {
    postOrderRekursif(root->left);
    postOrderRekursif(root->right);
    cout << "- " << root->info.namaWilayah << " (" << root->info.populasi
         << " jiwa)" << endl;
  }
}