data = list(map(int, input().split()))

N = data[0]
assets = data[1:]

assets.sort(reverse=True)

print(*assets)
