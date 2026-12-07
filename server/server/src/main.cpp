#include "core/message.hpp"

#include "oatpp/core/base/Environment.hpp"

#include <iostream>

int main() {
    oatpp::base::Environment::init();

    std::cout << core::message() << '\n';

    oatpp::base::Environment::destroy();

    return 0;
}