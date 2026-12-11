data = list(map(int, input().split()))

counts = {}
for x in data[1:]:
    counts[x] = counts.get(x, 0) + 1

best = min(counts)
for x in counts:
    if counts[x] > counts[best] or (counts[x] == counts[best] and x < best):
        best = x

print(best, counts[best])
