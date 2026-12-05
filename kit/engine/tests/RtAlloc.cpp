// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// Replaces every form of the global operator new and delete in the test program, so allocations inside an RtScope are
// counted. Memory comes from malloc (or an aligned allocation) and goes back through free.
#include "RtAlloc.h"

#include <atomic>
#include <cstdlib>
#include <new>

namespace {

thread_local int g_depth = 0;
std::atomic<size_t> g_count{0};

void* allocate(size_t n, size_t align) noexcept {
  if (g_depth > 0) g_count.fetch_add(1, std::memory_order_relaxed);
  if (n == 0) n = 1;
  if (align <= alignof(std::max_align_t)) return std::malloc(n);
  void* p = nullptr;
  if (align < sizeof(void*)) align = sizeof(void*);
  return posix_memalign(&p, align, n) == 0 ? p : nullptr;
}

void* allocateOrThrow(size_t n, size_t align) {
  void* p = allocate(n, align);
  if (!p) throw std::bad_alloc();
  return p;
}

}  // namespace

RtScope::RtScope() { ++g_depth; }
RtScope::~RtScope() { --g_depth; }
size_t rtAllocations() { return g_count.load(std::memory_order_relaxed); }
void rtResetAllocations() { g_count.store(0, std::memory_order_relaxed); }

void* operator new(size_t n) { return allocateOrThrow(n, 0); }
void* operator new[](size_t n) { return allocateOrThrow(n, 0); }
void* operator new(size_t n, const std::nothrow_t&) noexcept { return allocate(n, 0); }
void* operator new[](size_t n, const std::nothrow_t&) noexcept { return allocate(n, 0); }
void* operator new(size_t n, std::align_val_t a) { return allocateOrThrow(n, size_t(a)); }
void* operator new[](size_t n, std::align_val_t a) { return allocateOrThrow(n, size_t(a)); }
void* operator new(size_t n, std::align_val_t a, const std::nothrow_t&) noexcept { return allocate(n, size_t(a)); }
void* operator new[](size_t n, std::align_val_t a, const std::nothrow_t&) noexcept { return allocate(n, size_t(a)); }

void operator delete(void* p) noexcept { std::free(p); }
void operator delete[](void* p) noexcept { std::free(p); }
void operator delete(void* p, size_t) noexcept { std::free(p); }
void operator delete[](void* p, size_t) noexcept { std::free(p); }
void operator delete(void* p, const std::nothrow_t&) noexcept { std::free(p); }
void operator delete[](void* p, const std::nothrow_t&) noexcept { std::free(p); }
void operator delete(void* p, std::align_val_t) noexcept { std::free(p); }
void operator delete[](void* p, std::align_val_t) noexcept { std::free(p); }
void operator delete(void* p, size_t, std::align_val_t) noexcept { std::free(p); }
void operator delete[](void* p, size_t, std::align_val_t) noexcept { std::free(p); }
void operator delete(void* p, std::align_val_t, const std::nothrow_t&) noexcept { std::free(p); }
void operator delete[](void* p, std::align_val_t, const std::nothrow_t&) noexcept { std::free(p); }
