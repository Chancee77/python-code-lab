from decimal import Decimal, localcontext

a, b = map(int, input().split())

if a & (a - 1) == 0:
    bits = (a.bit_length() - 1) * b + 1
else:
    with localcontext() as ctx:
        ctx.prec = 50
        value = Decimal(a).ln() / Decimal(2).ln() * b
    bits = int(value) + 1

print(bits)
