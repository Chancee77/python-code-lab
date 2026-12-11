import math
a, b = map(int, input().split())
bits = math.floor(b * math.log2(a)) + 1
print(bits)
