data = list(map(int, input().split()))

N = data[0]
M = data[1]
returned = set(data[2:])

missing = []
for number in range(101, 101 + N):
    if number not in returned:
        missing.append(number)

print(*missing)
