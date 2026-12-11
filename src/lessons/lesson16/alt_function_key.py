N = int(input())
students = []
for i in range(N):
    row = list(map(int, input().split()))
    students.append((row[0], sum(row[1:]), row[3]))

def ranking_key(student):
    return (student[1], student[2])

students.sort(key=ranking_key, reverse=True)

for student in students:
    print(student[0])
