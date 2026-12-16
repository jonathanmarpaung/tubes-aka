#include "callback.h"

#include <nlohmann/json.hpp>

#include <utility>

void setCallbackMessage(Callback &callback, bool status, std::string_view message) {
    callback.has_message = true;
    callback.message = message;
    callback.status = status;
}

void setCallbackData(Callback &callback, bool status, long long data) {
    callback.has_data = true;
    callback.data = data;
    callback.status = status;
}

std::string callbackToJSON(Callback callback) {
    nlohmann::json response;

    response["status"] = callback.status;

    if (callback.has_message) {
        response["message"] = std::move(callback.message);
    }

    if (callback.has_data) {
        response["data"] = callback.data;
    }

    return response.dump(4);
}
