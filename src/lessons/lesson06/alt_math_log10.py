import math
a, b = map(int, input().split())
digits = math.floor(b * math.log10(a)) + 1
print(digits)
