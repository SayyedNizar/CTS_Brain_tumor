
import torch.nn as nn
from torchvision import models


NUM_CLASSES = 3


def create_model():

    model = models.vgg16(
        weights=None
    )

    # Replace final layer
    model.classifier[6] = nn.Linear(
        model.classifier[6].in_features,
        NUM_CLASSES
    )

    return model
