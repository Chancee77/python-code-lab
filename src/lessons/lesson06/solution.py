from decimal import Decimal, localcontext

a, b = map(int, input().split())

with localcontext() as ctx:
    ctx.prec = 50
    value = Decimal(a).log10() * b

digits = int(value) + 1
print(digits)
