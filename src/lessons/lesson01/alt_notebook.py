N=int(input())
for i in range(N): # 逐列
    line=''
    for j in range(N): # 逐欄
        line += '#' if (j-i)%4==0 else '.'
    print(line)
