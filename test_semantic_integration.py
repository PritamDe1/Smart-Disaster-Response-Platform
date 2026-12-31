from app.matching.similarity import calculate_semantic_similarity


text1 = (
    "Heavy rainfall caused water to enter residential homes."
)

text2 = (
    "Several houses were inundated following intense rainfall."
)

text3 = (
    "A government announced a new flood prevention project."
)


print("SIMILAR EVENT:")

print(calculate_semantic_similarity(text1, text2))


print("\nDIFFERENT EVENT:")

print(calculate_semantic_similarity(text1, text3))