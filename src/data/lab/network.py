import math
import random

random.seed(1)                      # same seed, same experiment


def sigmoid(z):
    return 1 / (1 + math.exp(-z))


XOR = [((0, 0), 0), ((0, 1), 1), ((1, 0), 1), ((1, 1), 0)]

# 2 inputs -> 2 hidden nodes -> 1 output node
W1 = [[random.uniform(-1, 1) for _ in range(2)] for _ in range(2)]
b1 = [0.0, 0.0]
W2 = [random.uniform(-1, 1) for _ in range(2)]
b2 = 0.0
rate = 0.5


def forward(x1, x2):
    h = [sigmoid(W1[j][0] * x1 + W1[j][1] * x2 + b1[j]) for j in range(2)]
    out = sigmoid(W2[0] * h[0] + W2[1] * h[1] + b2)
    return h, out


for epoch in range(1, 10001):
    loss = 0.0
    for (x1, x2), t in XOR:
        h, out = forward(x1, x2)                    # 1. forward pass
        loss -= t * math.log(out) + (1 - t) * math.log(1 - out)
        d_out = out - t                             # 2. error at the output
        for j in range(2):                          # 3. blame flows backwards
            d_h = d_out * W2[j] * h[j] * (1 - h[j])
            W2[j] -= rate * d_out * h[j]            # 4. step downhill
            W1[j][0] -= rate * d_h * x1
            W1[j][1] -= rate * d_h * x2
            b1[j] -= rate * d_h
        b2 -= rate * d_out
    if epoch in (1, 10, 100, 1000, 10000):
        print(f"epoch {epoch:5}: loss {loss / 4:.4f}")

for (x1, x2), t in XOR:
    print(x1, x2, "->", round(forward(x1, x2)[1], 3), "target", t)
