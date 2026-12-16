#include "BST.h"

#include <iostream>
#include <stack>

void createTree(AddrNode &root) {
    root = nullptr;
}

void destroyTree(AddrNode &root) {
    if (root == nullptr) {
        return;
    }
    
    destroyTree(root->left);
    destroyTree(root->right);
    destroyNode(root);
}

AddrNode createNode(Infotype info) {
    AddrNode new_node = new Node;
    new_node->info = info;
    new_node->left = nullptr;
    new_node->right = nullptr;

    return new_node;
}

void destroyNode(AddrNode &node) {
    delete node;
    node = nullptr;
}

void insertNode(AddrNode &root, AddrNode p) {
    if (root == nullptr) {
        root = p;
        return;
    }

    if (p->info.populasi < root->info.populasi) {
        insertNode(root->left, p);
    } else if (p->info.populasi > root->info.populasi) {
        insertNode(root->right, p);
    }
}

int countNode(AddrNode root) {
    if (root == nullptr) {
        return 0;
    }
    return (countNode(root->left) + countNode(root->right) + 1);
}

namespace recursive {
    void preorderTraversal(AddrNode root) {
        if (root == nullptr) {
            return;
        }

        // std::cout << root->info.populasi << " ";
        preorderTraversal(root->left);
        preorderTraversal(root->right);
    }

    void inorderTraversal(AddrNode root) {
        if (root == nullptr) {
            return;
        }

        inorderTraversal(root->left);
        // std::cout << root->info.populasi << " ";
        inorderTraversal(root->right);
    }

    void postorderTraversal(AddrNode root) {
        if (root == nullptr) {
            return;
        }

        postorderTraversal(root->left);
        postorderTraversal(root->right);
        // std::cout << root->info.populasi << " ";
    }
};

namespace iterative {
    void preorderTraversal(AddrNode root) {
        std::stack<AddrNode> stack;
        AddrNode node;

        if(root != nullptr) {
            stack.push(root);
        }

        while (!stack.empty()) {
            node = stack.top();
            stack.pop();

            // std::cout << node->info.populasi << " ";

            if (node->right != nullptr) {
                stack.push(node->right);
            }

            if (node->left != nullptr) {
                stack.push(node->left);
            }
        }
    }

    void inorderTraversal(AddrNode root) {
        std::stack<AddrNode> stack;
        AddrNode curr;

        if(root != nullptr) {
            stack.push(root);
        }

        while(!stack.empty()) {
            curr = stack.top();

            while(curr->left != nullptr) {
                stack.push(curr->left);
                curr = stack.top();
            }

            while(!stack.empty()) {
                curr = stack.top();
                stack.pop();

                // std::cout << curr->info.populasi << " ";

                if (curr->right != nullptr) {
                    stack.push(curr->right);
                    break;
                }
            }
        }
    }

    void postorderTraversal(AddrNode root) {
        std::stack<AddrNode> stack;
        std::stack<AddrNode> last_visited;
        AddrNode curr;

        if(root != nullptr) {
            stack.push(root);
        }

        while (!stack.empty()) {
            curr = stack.top();

            while (curr->left != nullptr) {
                stack.push(curr->left);
                curr = stack.top();
            }

            while(!stack.empty()) {
                curr = stack.top();
                stack.pop();

                if (!last_visited.empty() && curr == last_visited.top()) {
                    last_visited.pop();
                } else if (curr->right != nullptr) {
                    stack.push(curr);
                    stack.push(curr->right);
                    last_visited.push(curr);
                    break;
                }

                // std::cout << curr->info.populasi << " ";
            }
        }
    }
};
