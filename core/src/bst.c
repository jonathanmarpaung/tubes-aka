#include "bst.h"

#include <stdlib.h>

void createTree(AddrNode *root) {
  if (*root != NULL) {
    destroyTree(root);
  } else {
    *root = NULL;
  }
}

void destroyTree(AddrNode *root) {
  if (root == NULL || *root == NULL)
    return;

  destroyTree(&(*root)->left);
  destroyTree(&(*root)->right);

  free(*root);
  *root = NULL;
}

AddrNode createNode(const char *nama_wilayah, unsigned int populasi) {
  AddrNode new_node = (AddrNode)malloc(sizeof(Node));
  if (new_node == NULL)
    return NULL;

  new_node->nama_wilayah = nama_wilayah;
  new_node->populasi = populasi;
  new_node->left = NULL;
  new_node->right = NULL;
  return new_node;
}

void insertNode(AddrNode *root, AddrNode p) {
  if (root == NULL)
    return;

  if (*root == NULL) {
    *root = p;
    return;
  }

  if (p->populasi < (*root)->populasi) {
    insertNode(&(*root)->left, p);
  } else {
    insertNode(&(*root)->right, p);
  }
}