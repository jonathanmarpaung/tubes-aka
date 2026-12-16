#ifndef callback_h
#define callback_h

#include <string>

struct Callback {
    bool has_message = false;
    std::string message;

    bool has_data = false;
    long long data;

    bool status;
};

void setCallbackMessage(Callback &callback, bool status, std::string_view message);

void setCallbackData(Callback &callback, bool status, long long data);

std::string callbackToJSON(Callback callback);

#endif // callback_h
