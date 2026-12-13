import json
import re
import sys
from collections import Counter

FILLER_WORDS = [
    "um", "uh", "erm", "hmm", "basically", "actually",
    "literally", "you know", "i mean", "kind of", "sort of",
]

STOP_WORDS = {
    "a", "about", "after", "all", "also", "an", "and", "any", "are", "as",
    "at", "be", "because", "been", "but", "by", "can", "could", "did", "do",
    "does", "for", "from", "had", "has", "have", "he", "her", "him", "his",
    "how", "i", "if", "in", "into", "is", "it", "its", "it's", "i'm", "just",
    "me", "more", "my", "no", "not", "of", "on", "one", "or", "other", "our",
    "out", "she", "so", "some", "such", "than", "that", "the", "their",
    "them", "then", "there", "these", "they", "this", "those", "to", "up",
    "us", "very", "was", "we", "were", "what", "when", "where", "which",
    "while", "who", "will", "with", "would", "you", "your",
}


def split_words(text):
    return re.findall(r"[a-z0-9']+", text.lower())


def count_filler_words(text):
    lowered_text = text.lower()
    counts = {}

    for filler in FILLER_WORDS:
        matches = re.findall(r"\b" + re.escape(filler) + r"\b", lowered_text)
        if matches:
            counts[filler] = len(matches)

    return counts


def calculate_metrics(answers):
    all_words = []
    for answer in answers:
        all_words.extend(split_words(answer))

    word_counts = Counter(all_words)
    filler_counts = count_filler_words(" ".join(answers))

    repeated_words = [
        {"word": word, "count": count}
        for word, count in word_counts.most_common()
        if count > 1 and word not in STOP_WORDS and len(word) > 2
    ]

    return {
        "totalWords": len(all_words),
        "uniqueWords": len(word_counts),
        "averageWordsPerAnswer": round(len(all_words) / len(answers)) if answers else 0,
        "fillerWordCount": sum(filler_counts.values()),
        "fillerWords": filler_counts,
        "mostRepeatedWords": repeated_words[:6],
    }


def main():
    answers = json.loads(sys.stdin.buffer.read().decode("utf-8"))
    print(json.dumps(calculate_metrics(answers)))


if __name__ == "__main__":
    main()
