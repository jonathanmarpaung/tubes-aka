#include "BST.h"

adrNode createNode(infotype x) {
  adrNode p = new Node;
  p->info = x;
  p->left = nullptr;
  p->right = nullptr;
  return p;
}