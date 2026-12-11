N = int(input())

names = [input() for _ in range(N)]

print(*sorted(names), sep="\n")
