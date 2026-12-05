// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
#include <cstdio>
#include <cstring>
#include <exception>
#include "Test.h"

namespace kit_test {

std::vector<TestCase>& registry() {
  static std::vector<TestCase> r;
  return r;
}
namespace {
std::vector<std::string>& failures() {
  static std::vector<std::string> f;
  return f;
}
}  // namespace
void fail(const std::string& msg) { failures().push_back(msg); }
std::vector<std::string> takeFailures() {
  std::vector<std::string> out;
  out.swap(failures());
  return out;
}

}  // namespace kit_test

int main(int argc, char** argv) {
  const char* filter = argc > 1 ? argv[1] : nullptr;
  int passed = 0, failed = 0, skipped = 0, ran = 0;
  for (const kit_test::TestCase& t : kit_test::registry()) {
    if (filter && !std::strstr(t.name, filter)) continue;
    ++ran;
    std::string skip;
    try {
      t.fn();
    } catch (const kit_test::Abort&) {
    } catch (const kit_test::Skip& s) {
      skip = s.reason.empty() ? "skipped" : s.reason;
    } catch (const std::exception& e) {
      kit_test::fail(std::string("threw: ") + e.what());
    } catch (...) {
      kit_test::fail("threw something");
    }
    const std::vector<std::string> f = kit_test::takeFailures();
    if (!f.empty()) {
      ++failed;
      std::printf("FAIL %s\n", t.name);
      for (const std::string& m : f) std::printf("  %s\n", m.c_str());
    } else if (!skip.empty()) {
      ++skipped;
      std::printf("SKIP %s: %s\n", t.name, skip.c_str());
    } else {
      ++passed;
      std::printf("ok   %s\n", t.name);
    }
    std::fflush(stdout);
  }
  if (ran == 0) {
    std::printf("No tests match \"%s\".\n", filter ? filter : "");
    return 1;
  }
  std::printf("%d passed, %d failed, %d skipped\n", passed, failed, skipped);
  return failed == 0 ? 0 : 1;
}
