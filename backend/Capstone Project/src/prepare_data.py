"""
prepare_data.py
---------------
Replicates data analyst's cleaning steps from students_performance_3.ipynb
and saves student_data_clean.csv to data/processed/

Run this ONCE before model training.
"""

import pandas as pd
import numpy as np
import os

# ─────────────────────────────────────────────
# STEP 1: Load raw data
# ─────────────────────────────────────────────
raw_path = os.path.join('data', 'raw', 'student_performance.csv')
df = pd.read_csv(raw_path)

print("✅ Raw data loaded!")
print(f"   Shape: {df.shape}")
print(f"   Columns: {list(df.columns)}\n")

# ─────────────────────────────────────────────
# STEP 2: Drop 'Name' column (not useful)
# ─────────────────────────────────────────────
if 'Name' in df.columns:
    df.drop(columns=['Name'], inplace=True)
    print("✅ Dropped: Name column")

# ─────────────────────────────────────────────
# STEP 3: Encode binary Yes/No columns → 1/0
# ─────────────────────────────────────────────
yes_no_cols = [
    'Scholarship_Status',
    'Part_Time_Job',
    'Extracurricular_Activities',
    'Internet_Access',
    'Exam_Proximity'
]

for col in yes_no_cols:
    if col in df.columns:
        df[col] = df[col].map({'Yes': 1, 'No': 0})

print("✅ Binary encoded: Yes/No columns → 1/0")

# ─────────────────────────────────────────────
# STEP 4: Encode Gender (Male=1, Female=0)
# ─────────────────────────────────────────────
if 'Gender' in df.columns:
    df['Gender'] = df['Gender'].map({'Male': 1, 'Female': 0})
    print("✅ Encoded: Gender (Male=1, Female=0)")

# ─────────────────────────────────────────────
# STEP 5: Encode Parent_Education (ordinal)
# ─────────────────────────────────────────────
if 'Parent_Education' in df.columns:
    edu_map = {
        'High School': 0,
        'Bachelor': 1,
        'Master': 2,
        'PhD': 3
    }
    df['Parent_Education'] = df['Parent_Education'].map(edu_map)
    print("✅ Encoded: Parent_Education (ordinal 0-3)")

# ─────────────────────────────────────────────
# STEP 6: One-hot encode Major
# ─────────────────────────────────────────────
if 'Major' in df.columns:
    df = pd.get_dummies(df, columns=['Major'], prefix='Major')
    # Convert boolean to int
    for col in df.columns:
        if col.startswith('Major_'):
            df[col] = df[col].astype(int)
    print("✅ One-hot encoded: Major")

# ─────────────────────────────────────────────
# STEP 7: One-hot encode Living_Area
# ─────────────────────────────────────────────
if 'Living_Area' in df.columns:
    df = pd.get_dummies(df, columns=['Living_Area'], prefix='Living_Area')
    for col in df.columns:
        if col.startswith('Living_Area_'):
            df[col] = df[col].astype(int)
    print("✅ One-hot encoded: Living_Area")

# ─────────────────────────────────────────────
# STEP 8: Add At_Risk column
# ─────────────────────────────────────────────
if 'Average_Score' in df.columns:
    df['At_Risk'] = (df['Average_Score'] < 40).astype(int)
    print("✅ Added: At_Risk column (1 if Average_Score < 40)")

# ─────────────────────────────────────────────
# STEP 9: Save cleaned data
# ─────────────────────────────────────────────
processed_path = os.path.join('data', 'processed', 'student_data_clean.csv')
df.to_csv(processed_path, index=False)

print(f"\n✅ Clean CSV saved to: {processed_path}")
print(f"   Final shape: {df.shape}")
print(f"   Columns: {list(df.columns)}")
