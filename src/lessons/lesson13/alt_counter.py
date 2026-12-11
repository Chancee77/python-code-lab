from collections import Counter

data = list(map(int, input().split()))
songs = data[1:]

counts = Counter(songs)

song, times = counts.most_common(1)[0]

print(song, times)
