N = int(input())

students = []

for i in range(N):
    row = list(map(int, input().split()))

    student_id = row[0]
    total = sum(row[1:])
    math_score = row[3]

    students.append((student_id, total, math_score))

students.sort(
    key=lambda s: (s[1], s[2]),
    reverse=True
)

for student in students:
    print(student[0])
