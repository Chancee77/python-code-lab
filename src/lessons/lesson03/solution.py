s = input().strip()

a = int(s[:2])
op = s[2]
b = int(s[3:])

if op == "+":
    print(a + b)
elif op == "-":
    print(a - b)
else:
    print(a * b)
