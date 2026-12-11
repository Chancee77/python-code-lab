R, C = map(int, input().split())
for i in range(1, R + 1):
    print(" ".join([f"{j}x{i}={j*i:3d}" for j in range(1, C + 1)]))
