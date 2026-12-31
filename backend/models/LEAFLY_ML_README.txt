
LEAFLY - ML MODEL HANDOVER

Model: MobileNetV2 transfer learning
Input dimensions: 224 x 224 x 3
Output classes: 15
Test accuracy: 99.31% (144/145)

Preprocessing:
- RGB images
- Resize to 224 x 224
- MobileNetV2 preprocess_input
- Pixel range expected: [-1, 1]

Important:
Use the exact class order in LEAFLY_classes.json.
Do not alphabetically reorder the classes.

Test error:
One aloe_vera image was predicted as snake_plant.

Dataset:
15 plant classes.
Dataset license reported as CC-BY-4.0.
Check the notebook for original dataset sources and attribution.
