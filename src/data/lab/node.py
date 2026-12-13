import math


def step(z):
    return 1 if z >= 0 else 0


def sigmoid(z):
    return 1 / (1 + math.exp(-z))


class Node:
    """One computational node: a weighted sum, then an activation."""

    def __init__(self, weights, bias, activation=sigmoid):
        self.weights = weights
        self.bias = bias
        self.activation = activation

    def output(self, inputs):
        z = sum(w * x for w, x in zip(self.weights, inputs)) + self.bias
        return self.activation(z)


# Hypothesis: these weights make the node an AND gate.
and_gate = Node(weights=[1, 1], bias=-1.5, activation=step)

for x1 in (0, 1):
    for x2 in (0, 1):
        print(x1, x2, "->", and_gate.output([x1, x2]))
