s = input().strip()

tail = s[-5:]
padded = tail.rjust(5, "*")

print("[" + "*****" + padded + "]")
