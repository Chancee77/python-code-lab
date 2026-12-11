data = list(map(int, input().split()))

N = data[0]
songs = data[1:]

best_song = songs[0]
best_count = 0

for song in songs:
    count = songs.count(song)

    if count > best_count:
        best_song = song
        best_count = count

print(best_song, best_count)
