R, C = map(int, input().split())

for i in range(1, R + 1):
    row = []
    for j in range(1, C + 1):
        row.append(f"{j}x{i}={j*i:3d}")
    print(" ".join(row))
