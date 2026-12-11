#include "BST.h"

void insertNode(adrNode &root, adrNode p) {
  if (root == nullptr) {
    root = p;
  } else if (p->info.populasi < root->info.populasi) {
    insertNode(root->left, p);
  } else {
    insertNode(root->right, p);
  }
}