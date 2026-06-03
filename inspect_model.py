import tensorflow as tf
import sys

try:
    model_path = r"c:\Karthik\Engg\Projects\Agentic AI\Leaf Disease Detection\Models\best_model.h5"
    # Load model using tf.keras
    model = tf.keras.models.load_model(model_path)
    
    print("=== Model Summary ===")
    model.summary()
    
    print("\n=== Model Configuration ===")
    print("Input shape:", model.input_shape)
    print("Output shape:", model.output_shape)
    
    # Try to see if there are any embedded class names (rare, but possible in custom objects or config)
    print("\nNumber of predicted classes:", model.output_shape[-1])
    
except Exception as e:
    print(f"Error loading model: {e}")
