#include "BST.h"

void postOrderIteratif(adrNode root) {
  Node p;

  if (root == nullptr) {
    return;
  }
  p.left = root;
  p.right = nullptr;

  adrNode curr = &p;
  while (curr != nullptr) {
    if (curr->left == nullptr) {
      curr = curr->right;
    } else {
      adrNode pred = curr->left;
      while (pred->right != nullptr && pred->right != curr) {
        pred = pred->right;
      }

      if (pred->right == nullptr) {
        pred->right = curr;
        curr = curr->left;
      } else {
        printReverseEdge(curr->left, pred);
        pred->right = nullptr;
        curr = curr->right;
      }
    }
  }
}