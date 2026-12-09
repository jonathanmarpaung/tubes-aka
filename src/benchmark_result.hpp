#ifndef BENCHMARK_RESULT_HPP_
#define BENCHMARK_RESULT_HPP_

struct BenchmarkResult {
  int input_size;
  double iterative_us;
  double recursive_us;
};

#endif // BENCHMARK_RESULT_HPP_
