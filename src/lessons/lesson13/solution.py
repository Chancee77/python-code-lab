data = list(map(int, input().split()))

N = data[0]
songs = data[1:]

counts = {}

for song in songs:
    counts[song] = counts.get(song, 0) + 1

best_song = max(counts, key=counts.get)

print(best_song, counts[best_song])
