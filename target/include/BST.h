#ifndef BST_H_
#define BST_H_

#include <iostream>
#include <string>

using namespace std;

struct Wilayah {
  string namaWilayah;
  int populasi;
};

typedef Wilayah infotype;
typedef struct Node *adrNode;

struct Node {
  infotype info;
  adrNode left;
  adrNode right;
};

void createTree(adrNode &root);
adrNode createNode(infotype x);
void insertNode(adrNode &root, adrNode p);

void preOrderRekursif(adrNode root);
void inOrderRekursif(adrNode root);
void postOrderRekursif(adrNode root);

void printReverseEdge(adrNode from, adrNode to);

void preOrderIteratif(adrNode root);
void inOrderIteratif(adrNode root);
void postOrderIteratif(adrNode root);

#endif // BST_H_
