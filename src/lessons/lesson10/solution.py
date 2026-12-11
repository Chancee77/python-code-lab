data = list(map(int, input().split()))

N = data[0]
scores = data[1:N + 1]
M = data[-1]

passed = 0
failed = 0
for score in scores:
    if score >= M:
        passed += 1
    else:
        failed += 1

print(passed, failed)
