import math

def distance(x1, y1, z1, x2, y2, z2):
    dx = x2 - x1
    dy = y2 - y1
    dz = z2 - z1
    return math.sqrt(dx**2 + dy**2 + dz**2)

x1, y1, z1, x2, y2, z2 = map(float, input().split())
d = distance(x1, y1, z1, x2, y2, z2)
print(f"{d:.2f}")
