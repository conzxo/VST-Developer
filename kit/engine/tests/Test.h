// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// A tiny self-written test runner: TEST(name) { CHECK(...); }. Run `kit_engine_tests [filter]`: a filter runs the tests
// whose names contain it. fail() records a failure and carries on (the rig uses it from inside a run); a failed CHECK
// records one and ends the test; SKIP ends it as skipped, saying why.
#pragma once
#include <cmath>
#include <string>
#include <vector>

namespace kit_test {

struct TestCase {
  const char* name;
  void (*fn)();
};
std::vector<TestCase>& registry();
struct Registrar {
  Registrar(const char* n, void (*f)()) { registry().push_back({n, f}); }
};
struct Abort {};
struct Skip {
  std::string reason;
};

void fail(const std::string& msg);
std::vector<std::string> takeFailures();  // this test's failures so far, cleared

}  // namespace kit_test

#define KIT_TEST_STR2(x) #x
#define KIT_TEST_STR(x) KIT_TEST_STR2(x)
#define TEST(name)                                                         \
  static void name();                                                      \
  static kit_test::Registrar name##_registrar(#name, &name);               \
  static void name()
#define CHECK(cond)                                                                                  \
  do {                                                                                               \
    if (!(cond)) {                                                                                   \
      kit_test::fail(std::string(__FILE__ ":" KIT_TEST_STR(__LINE__) ": CHECK(") + #cond + ")");     \
      throw kit_test::Abort{};                                                                       \
    }                                                                                                \
  } while (0)
#define CHECK_NEAR(a, b, tol)                                                                        \
  do {                                                                                               \
    const double kit_a_ = (a), kit_b_ = (b);                                                         \
    if (!(std::fabs(kit_a_ - kit_b_) <= (tol))) {                                                    \
      kit_test::fail(std::string(__FILE__ ":" KIT_TEST_STR(__LINE__) ": ") + #a + " = " +            \
                     std::to_string(kit_a_) + ", " + #b + " = " + std::to_string(kit_b_));           \
      throw kit_test::Abort{};                                                                       \
    }                                                                                                \
  } while (0)
#define SKIP(reason) throw kit_test::Skip{reason}
