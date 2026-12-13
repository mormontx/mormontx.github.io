AND = [((0, 0), 0), ((0, 1), 0), ((1, 0), 0), ((1, 1), 1)]
XOR = [((0, 0), 0), ((0, 1), 1), ((1, 0), 1), ((1, 1), 0)]


def train_perceptron(data, rate=0.1, max_epochs=40):
    """Rosenblatt's rule: nudge the weights only when the node is wrong."""
    w1, w2, b = 0.0, 0.0, 0.0
    for epoch in range(1, max_epochs + 1):
        mistakes = 0
        for (x1, x2), target in data:
            y = 1 if w1 * x1 + w2 * x2 + b >= 0 else 0
            error = target - y          # +1, 0 or -1
            if error != 0:
                mistakes += 1
                w1 += rate * error * x1
                w2 += rate * error * x2
                b += rate * error
        print(f"epoch {epoch:2}: {mistakes} mistakes")
        if mistakes == 0:               # a clean pass: the line is found
            return round(w1, 3), round(w2, 3), round(b, 3)
    return None                         # never settled


print("AND ->", train_perceptron(AND))
print("XOR ->", train_perceptron(XOR, max_epochs=10))
