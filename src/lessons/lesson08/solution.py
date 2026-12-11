data = list(map(int, input().split()))

N = data[0]
nums = data[1:]

result = []
for i in range(N - 1, -1, -1):
    result.append(nums[i])

print(*result)
