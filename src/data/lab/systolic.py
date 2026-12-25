"""A systolic array, one clock tick at a time.

Each processing element (PE) keeps its own running sum. Values of X enter
at the left edge and move one PE right per tick; values of W enter at the
top and move one PE down. Every value is read from memory exactly once.
"""

X = [[1, 2, 0],
     [0, 1, 3],
     [2, 1, 1]]   # inputs: one row per example
W = [[1, 0, 2],
     [3, 1, 0],
     [0, 2, 1]]   # weights: one column per node
n = len(X)


def one_alu(X, W):
    """One ALU: fetch both numbers of every product from memory."""
    reads = writes = 0
    Z = [[0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            acc = 0                       # the running sum stays in a register
            for k in range(n):
                x = X[i][k]               # trip across the bus
                w = W[k][j]               # and another
                reads += 2
                acc += x * w              # one MAC
            Z[i][j] = acc                 # write the result back
            writes += 1
    return Z, reads, writes


def systolic(X, W):
    """n x n PEs. Row i of X starts i ticks late, column j of W j ticks late."""
    reads = macs = 0
    acc = [[0] * n for _ in range(n)]
    a = [[None] * n for _ in range(n)]    # the value each PE holds from the left
    b = [[None] * n for _ in range(n)]    # the value each PE holds from above
    ticks = 3 * n - 2
    for t in range(ticks):
        # 1. Shift: every value moves one PE right (a) or one PE down (b).
        for i in range(n):
            for j in range(n - 1, 0, -1):
                a[i][j] = a[i][j - 1]
        for j in range(n):
            for i in range(n - 1, 0, -1):
                b[i][j] = b[i - 1][j]
        # 2. Feed the edges, in a staircase: the only reads from memory.
        for i in range(n):
            k = t - i
            a[i][0] = X[i][k] if 0 <= k < n else None
            if 0 <= k < n:
                reads += 1
        for j in range(n):
            k = t - j
            b[0][j] = W[k][j] if 0 <= k < n else None
            if 0 <= k < n:
                reads += 1
        # 3. Compute: every PE holding two values does one MAC.
        for i in range(n):
            for j in range(n):
                if a[i][j] is not None and b[i][j] is not None:
                    acc[i][j] += a[i][j] * b[i][j]
                    macs += 1
    writes = n * n                        # each PE writes its total once
    return acc, reads, writes, macs, ticks


Z1, r1, w1 = one_alu(X, W)
Z2, r2, w2, macs, ticks = systolic(X, W)
print("Z =", Z2, "same as one ALU:", Z1 == Z2)
print(f"one ALU:  {n**3} MACs, {r1} reads, {w1} writes")
print(f"systolic: {macs} MACs, {r2} reads, {w2} writes, {ticks} ticks")
