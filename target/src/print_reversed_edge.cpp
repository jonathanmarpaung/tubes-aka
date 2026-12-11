#include "BST.h"

void printReverseEdge(adrNode from, adrNode to) {
  if (from == to) {
    cout << "- " << from->info.namaWilayah << " (" << from->info.populasi
         << " jiwa)" << endl;
    return;
  }

  adrNode prev = nullptr;
  adrNode curr = from;
  adrNode next = nullptr;
  while (curr != to) {
    next = curr->right;
    curr->right = prev;
    prev = curr;
    curr = next;
  }
  to->right = prev;
  curr = to;
  while (curr != from) {
    cout << "- " << curr->info.namaWilayah << " (" << curr->info.populasi
         << " jiwa)" << endl;
    curr = curr->right;
  }
  cout << "- " << from->info.namaWilayah << " (" << from->info.populasi
       << " jiwa)" << endl;

  prev = nullptr;
  curr = to;
  while (curr != from) {
    next = curr->right;
    curr->right = prev;
    prev = curr;
    curr = next;
  }
  from->right = prev;
}