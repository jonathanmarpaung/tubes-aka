#ifndef BST_H_
#define BST_H_

typedef struct Node {
  const char   *nama_wilayah;
  unsigned int  populasi;
  struct Node  *left;
  struct Node  *right;
} Node, *AddrNode;

#ifdef __cplusplus
extern "C" {
#endif

void createTree(AddrNode *root);

void destroyTree(AddrNode *root);

AddrNode createNode(const char *nama_wilayah, unsigned int populasi);

void insertNode(AddrNode *root, AddrNode p);

#ifdef __cplusplus
}
#endif

#endif // BST_H_