data = list(map(int, input().split()))

N = data[0]
nums = data[1:]

lowest = nums[0]
pos = 0
for i in range(1, N):
    if nums[i] < lowest:
        lowest = nums[i]
        pos = i

print(pos + 1, lowest)
