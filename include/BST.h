#ifndef BST_h
#define BST_h

#include <string>

typedef struct Node *AddrNode;

struct Infotype {
    std::string wilayah;
    int populasi;
};

struct Node {
    Infotype info;
    AddrNode left;
    AddrNode right;
};

void createTree(AddrNode &root);

void destroyTree(AddrNode &root);

AddrNode createNode(Infotype info);

void destroyNode(AddrNode &node);

void insertNode(AddrNode &root, AddrNode p);

int countNode(AddrNode root);

namespace recursive {
    void preorderTraversal(AddrNode root);

    void inorderTraversal(AddrNode root);
    
    void postorderTraversal(AddrNode root);
};

namespace iterative {
    void preorderTraversal(AddrNode root);

    void inorderTraversal(AddrNode root);

    void postorderTraversal(AddrNode root);
};

#endif // BST_h
