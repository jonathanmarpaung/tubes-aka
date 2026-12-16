#include "utility.h"
#include "callback.h"
#include "status.h"
#include "BST.h"

#include <httplib.h>
#include <nlohmann/json.hpp>

#include <string>
#include <chrono>
#include <mutex>
#include <functional>

#define JSON_RESPONSE_TYPE "text/json"

int main() {
    AddrNode root;
    Status status;
    httplib::Server server;
    std::mutex lock_mutex;

    setStatus(status, Status::NotReady);

    server.Get("/status", [&](const httplib::Request &, httplib::Response &res) {
        Callback callback;        

        std::lock_guard<std::mutex> lock(lock_mutex);

        if (status == Status::Ready) {
            setCallbackMessage(callback, true, "The tree has been created.");
        } else if (status == Status::NotReady) {
            setCallbackMessage(callback, false, "The tree has not been created yet!");
        } else {
            setCallbackMessage(callback, false, "Found anomaly!");
        }

        res.set_content(callbackToJSON(callback), JSON_RESPONSE_TYPE);
    });

    server.Post("/create", [&](const httplib::Request &, httplib::Response &res) {
        Callback callback;
        
        std::lock_guard<std::mutex> lock(lock_mutex);

        if (status == Status::NotReady) {
            createTree(root);
            setStatus(status, Status::Ready);
            setCallbackMessage(callback, true, "The tree has been created.");
        } else {
            setCallbackMessage(callback, false, "The tree has already been created!");
        }
        
        res.set_content(callbackToJSON(callback), JSON_RESPONSE_TYPE);
    });

    server.Post("/insert/:wilayah/:populasi", [&](const httplib::Request &req, httplib::Response &res) {
        Callback callback;
        std::string param_wilayah, param_populasi;

        int populasi;
        bool is_valid;

        std::lock_guard<std::mutex> lock(lock_mutex);

        param_wilayah = req.path_params.at("wilayah");
        param_populasi = req.path_params.at("populasi");

        is_valid = isNumber(param_populasi);
        if (is_valid) {
            populasi = std::stoi(param_populasi);
        }

        is_valid = populasi >= 0;
        if (!is_valid) {
            setCallbackMessage(callback, false, "Invalid parameter 'populasi'!");
            res.set_content(callbackToJSON(callback), JSON_RESPONSE_TYPE);
            return;
        }

        std::cout << populasi << std::endl;

        if (status == Status::Ready) {
            insertNode(root, createNode({ std::move(param_wilayah), populasi }));
            setCallbackMessage(callback, true, "Info has been inserted.");
        } else {
            setCallbackMessage(callback, false, "The tree is not ready!");
        }

        res.set_content(callbackToJSON(callback), JSON_RESPONSE_TYPE);
    });

    server.Get("/count", [&](const httplib::Request &, httplib::Response &res) {
        Callback callback;

        std::lock_guard<std::mutex> lock(lock_mutex);

        if (status == Status::Ready) {
            setCallbackData(callback, true, countNode(root));
        } else {
            setCallbackMessage(callback, false, "The tree is not ready!");
        }

        res.set_content(callbackToJSON(callback), JSON_RESPONSE_TYPE);
    });

    server.Get("/measure/:method/:order", [&](const httplib::Request &req, httplib::Response &res) {
        Callback callback;
        std::string param_method, param_order;
        std::function<void(AddrNode)> selected_function;
        bool invalid_method, invalid_order;

        std::lock_guard<std::mutex> lock(lock_mutex);

        param_method = req.path_params.at("method");
        param_order = req.path_params.at("order");

        if (status == Status::NotReady) {
            setCallbackMessage(callback, false, "The tree is not ready!");
            res.set_content(callbackToJSON(callback), JSON_RESPONSE_TYPE);
            return;    
        }

        invalid_method = false;
        invalid_order = false;

        if (param_method == "recursive") {
            if (param_order == "preorder") {
                selected_function = recursive::preorderTraversal;
            } else if (param_order == "inorder") {
                selected_function = recursive::inorderTraversal;
            } else if (param_order == "postorder") {
                selected_function = recursive::postorderTraversal;
            } else {
                invalid_order = true;
            }
        } else if (param_method == "iterative") {
            if (param_order == "preorder") {
                selected_function = iterative::preorderTraversal;
            } else if (param_order == "inorder") {
                selected_function = iterative::inorderTraversal;
            } else if (param_order == "postorder") {
                selected_function = iterative::postorderTraversal;
            } else {
                invalid_order = true;
            }
        } else {
            invalid_method = true;
        }

        if(invalid_method) {
            setCallbackMessage(callback, false, "Invalid parameter 'method'!");
            res.set_content(callbackToJSON(callback), JSON_RESPONSE_TYPE);
            return;
        }

        if(invalid_order) {
            setCallbackMessage(callback, false, "Invalid parameter 'order'!");
            res.set_content(callbackToJSON(callback), JSON_RESPONSE_TYPE);
            return;
        }

        auto start = std::chrono::steady_clock::now();

        selected_function(root);
        
        auto end = std::chrono::steady_clock::now();
        auto duration = std::chrono::duration_cast<std::chrono::nanoseconds>(end - start).count();

        setCallbackData(callback, true, duration);
        res.set_content(callbackToJSON(callback), JSON_RESPONSE_TYPE);
    });

    server.Delete("/destroy", [&](const httplib::Request &, httplib::Response &res) {
        Callback callback;

        std::lock_guard<std::mutex> lock(lock_mutex);

        if(status == Status::Ready) {
            destroyTree(root);
            setStatus(status, Status::NotReady);
            setCallbackMessage(callback, true, "The tree has been destroyed.");
        } else {
            setCallbackMessage(callback, false, "The tree has not been created yet!");
        }

        res.set_content(callbackToJSON(callback), JSON_RESPONSE_TYPE);
    });

    server.listen("0.0.0.0", 8080);
    return 0;
}