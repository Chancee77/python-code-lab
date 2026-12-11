N = int(input())

names = []

for i in range(N):
    name = input()
    names.append(name)

names.sort()

for name in names:
    print(name)
