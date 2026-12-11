data = list(map(int, input().split()))

N = data[0]
assets = data[1:]

for i in range(N - 1):
    for j in range(N - 1 - i):
        if assets[j] < assets[j + 1]:
            assets[j], assets[j + 1] = assets[j + 1], assets[j]

print(*assets)
