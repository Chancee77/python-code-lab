N = int(input())

students = []

for i in range(N):
    row = list(map(int, input().split()))

    student_id = row[0]
    total = sum(row[1:])
    math_score = row[3]

    students.append([student_id, total, math_score])

for i in range(N-1):
    for j in range(N-1-i):
        a = students[j]
        b = students[j+1]

        if a[1] < b[1] or (
            a[1] == b[1] and a[2] < b[2]
        ):
            students[j], students[j+1] = students[j+1], students[j]

for student in students:
    print(student[0])
