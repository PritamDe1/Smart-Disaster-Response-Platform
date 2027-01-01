from sentence_transformers import SentenceTransformer
from sentence_transformers.util import cos_sim


# Load multilingual embedding model

MODEL_NAME = "intfloat/multilingual-e5-small"

print("Loading semantic similarity model...")

model = SentenceTransformer(
    MODEL_NAME,
    device="cpu"
)

print("Model loaded successfully!")


# Function to calculate semantic similarity

def semantic_similarity(text1, text2):

    if not text1.strip() or not text2.strip():
        raise ValueError("Both texts must contain information.")

    # E5 uses the query prefix for symmetric
    # sentence similarity tasks.

    sentences = [
        f"query: {text1}",
        f"query: {text2}"
    ]

    embeddings = model.encode(
        sentences,
        normalize_embeddings=True,
        convert_to_tensor=True
    )

    score = cos_sim(
        embeddings[0],
        embeddings[1]
    ).item()

    return round(float(score), 4)


# TEST 1: Similar meaning

citizen1 = (
    "Heavy rainfall caused water to enter residential homes."
)

news1 = (
    "Several houses were inundated following intense rainfall."
)

print("\nTEST 1: SIMILAR MEANING")

print(
    semantic_similarity(citizen1, news1)
)


# TEST 2: Same topic, different event

citizen2 = (
    "Flooding occurred in Cuttack after heavy rainfall."
)

news2 = (
    "Kerala government announced a flood prevention project."
)

print("\nTEST 2: DIFFERENT EVENT")

print(
    semantic_similarity(citizen2, news2)
)


# TEST 3: Different disaster

citizen3 = (
    "Flooding occurred in Cuttack."
)

news3 = (
    "An earthquake damaged buildings in Nepal."
)

print("\nTEST 3: DIFFERENT DISASTER")

print(
    semantic_similarity(citizen3, news3)
)


# TEST 4: Cross-language similarity

citizen4 = (
    "কটকে ভারী বৃষ্টির কারণে বাড়িঘরে জল ঢুকে পড়েছে।"
)

news4 = (
    "Heavy rainfall flooded homes in Cuttack."
)

print("\nTEST 4: CROSS-LANGUAGE SIMILARITY")

print(
    semantic_similarity(citizen4, news4)
)