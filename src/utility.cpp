#include "utility.h"

bool isNumber(std::string_view x) {
    bool is_negative;

    is_negative = false;

    if(x == "-") { return false; }

    for (const char &c : x) {
        if(c == '-' && !is_negative) {
            is_negative = true;
        } else if (!std::isdigit(c)) {
            return false;
        }
    }
    
    return true;
}